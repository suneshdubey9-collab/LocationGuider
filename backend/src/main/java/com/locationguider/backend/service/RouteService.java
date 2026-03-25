package com.locationguider.backend.service;

import com.locationguider.backend.client.OpenRouteClient;
import com.locationguider.backend.client.OverpassClient;
import com.locationguider.backend.client.OverpassClient.PlaceCategory;
import com.locationguider.backend.config.LocationGuiderProperties;
import com.locationguider.backend.dto.PlaceDto;
import com.locationguider.backend.dto.RouteRequest;
import com.locationguider.backend.dto.RouteResponse;
import com.locationguider.backend.exception.ExternalServiceException;
import com.locationguider.backend.exception.RouteProcessingException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class RouteService {

    private static final double EARTH_RADIUS_KM = 6371.0;

    private final OpenRouteClient openRouteClient;
    private final OverpassClient overpassClient;
    private final LocationGuiderProperties properties;

    public RouteResponse getRouteDetails(RouteRequest request) {
        String source = request.getSource().trim();
        String destination = request.getDestination().trim();

        log.info("Building route details for source={} destination={}", source, destination);

        if (source.equalsIgnoreCase(destination)) {
            throw new RouteProcessingException("source and destination must be different locations");
        }

        double[] sourceCoordinate = openRouteClient.getCoordinates(source);
        double[] destinationCoordinate = openRouteClient.getCoordinates(destination);
        OpenRouteClient.RouteDetails routeDetails = openRouteClient.getRoute(sourceCoordinate, destinationCoordinate);

        List<SampledPoint> sampledPoints = sampleRoute(routeDetails.routePoints(), properties.getRouteSampling().getIntervalKm());
        AggregatedPlaces aggregatedPlaces = collectPlaces(sampledPoints);

        return new RouteResponse(
            formatDistance(routeDetails.distanceMeters()),
            formatDuration(routeDetails.durationSeconds()),
            buildMockTolls(sampledPoints, routeDetails.distanceMeters()),
            aggregatedPlaces.restPoints(),
            aggregatedPlaces.fuelStations(),
            aggregatedPlaces.hotels(),
            aggregatedPlaces.touristPlaces()
        );
    }

    private AggregatedPlaces collectPlaces(List<SampledPoint> sampledPoints) {
        Map<String, ScoredPlace> restPoints = new LinkedHashMap<>();
        Map<String, ScoredPlace> fuelStations = new LinkedHashMap<>();
        Map<String, ScoredPlace> hotels = new LinkedHashMap<>();
        Map<String, ScoredPlace> touristPlaces = new LinkedHashMap<>();

        AtomicInteger failedLookups = new AtomicInteger();
        List<LookupResult> lookupResults = sampledPoints.parallelStream()
            .map(sampledPoint -> lookupPlaces(sampledPoint, failedLookups))
            .toList();

        for (LookupResult lookupResult : lookupResults) {
            for (OverpassClient.NearbyPlace nearbyPlace : lookupResult.nearbyPlaces()) {
                switch (nearbyPlace.category()) {
                    case REST -> addPlace(restPoints, nearbyPlace, lookupResult.sampledPoint(), "Restaurant");
                    case FUEL -> addPlace(fuelStations, nearbyPlace, lookupResult.sampledPoint(), "Fuel Station");
                    case HOTEL -> addPlace(hotels, nearbyPlace, lookupResult.sampledPoint(), "Hotel");
                    case TOURIST -> addPlace(touristPlaces, nearbyPlace, lookupResult.sampledPoint(), "Tourist Place");
                }
            }
        }

        if (failedLookups.get() == sampledPoints.size() && !sampledPoints.isEmpty()) {
            log.warn("All Overpass lookups failed. Returning route summary with mock tolls and empty place lists.");
        }

        int limit = properties.getOverpass().getMaxItemsPerCategory();
        return new AggregatedPlaces(
            limitPlaces(restPoints, limit),
            limitPlaces(fuelStations, limit),
            limitPlaces(hotels, limit),
            limitPlaces(touristPlaces, limit)
        );
    }

    private LookupResult lookupPlaces(SampledPoint sampledPoint, AtomicInteger failedLookups) {
        try {
            return new LookupResult(sampledPoint, overpassClient.searchNearby(sampledPoint.lat(), sampledPoint.lng()));
        } catch (ExternalServiceException exception) {
            failedLookups.incrementAndGet();
            log.warn("Overpass lookup failed near km {}", sampledPoint.distanceKm(), exception);
            return new LookupResult(sampledPoint, List.of());
        }
    }

    private void addPlace(
        Map<String, ScoredPlace> target,
        OverpassClient.NearbyPlace nearbyPlace,
        SampledPoint sampledPoint,
        String fallbackPrefix
    ) {
        String displayName = StringUtils.hasText(nearbyPlace.name())
            ? nearbyPlace.name().trim()
            : fallbackPrefix + " near " + formatDistance(sampledPoint.distanceKm() * 1000);

        String key = (displayName.toLowerCase(Locale.ENGLISH) + "-" + roundCoordinate(nearbyPlace.lat()) + "-" + roundCoordinate(nearbyPlace.lng()));
        target.putIfAbsent(
            key,
            new ScoredPlace(
                sampledPoint.distanceKm(),
                new PlaceDto(displayName, formatDistance(sampledPoint.distanceKm() * 1000), nearbyPlace.lat(), nearbyPlace.lng())
            )
        );
    }

    private List<PlaceDto> buildMockTolls(List<SampledPoint> sampledPoints, double totalDistanceMeters) {
        if (sampledPoints.isEmpty() || totalDistanceMeters <= 0) {
            return List.of();
        }

        double totalDistanceKm = totalDistanceMeters / 1000.0;
        int tollCount = totalDistanceKm < 80 ? 1 : Math.min(4, Math.max(1, (int) Math.round(totalDistanceKm / 150.0)));
        List<PlaceDto> tolls = new ArrayList<>();

        for (int index = 1; index <= tollCount; index++) {
            double targetDistanceKm = (totalDistanceKm * index) / (tollCount + 1);
            SampledPoint closestPoint = sampledPoints.stream()
                .min(Comparator.comparingDouble(point -> Math.abs(point.distanceKm() - targetDistanceKm)))
                .orElse(sampledPoints.get(sampledPoints.size() - 1));

            tolls.add(new PlaceDto(
                "Toll Plaza " + index,
                formatDistance(closestPoint.distanceKm() * 1000),
                closestPoint.lat(),
                closestPoint.lng()
            ));
        }

        return tolls;
    }

    private List<PlaceDto> limitPlaces(Map<String, ScoredPlace> places, int limit) {
        return places.values().stream()
            .sorted(Comparator.comparingDouble(ScoredPlace::distanceKm))
            .limit(limit)
            .map(ScoredPlace::place)
            .toList();
    }

    private List<SampledPoint> sampleRoute(List<OpenRouteClient.Coordinate> routePoints, double intervalKm) {
        if (routePoints.size() < 2) {
            return List.of();
        }

        List<SampledPoint> sampledPoints = new ArrayList<>();
        sampledPoints.add(new SampledPoint(routePoints.get(0).lat(), routePoints.get(0).lng(), 0));

        double nextThresholdKm = intervalKm;
        double traversedKm = 0;

        for (int index = 1; index < routePoints.size(); index++) {
            OpenRouteClient.Coordinate previous = routePoints.get(index - 1);
            OpenRouteClient.Coordinate current = routePoints.get(index);
            double segmentKm = haversineKm(previous.lat(), previous.lng(), current.lat(), current.lng());
            if (segmentKm <= 0) {
                continue;
            }

            while (traversedKm + segmentKm >= nextThresholdKm) {
                double ratio = (nextThresholdKm - traversedKm) / segmentKm;
                sampledPoints.add(new SampledPoint(
                    interpolate(previous.lat(), current.lat(), ratio),
                    interpolate(previous.lng(), current.lng(), ratio),
                    nextThresholdKm
                ));
                nextThresholdKm += intervalKm;
            }

            traversedKm += segmentKm;
        }

        OpenRouteClient.Coordinate finalPoint = routePoints.get(routePoints.size() - 1);
        SampledPoint lastSample = sampledPoints.get(sampledPoints.size() - 1);
        if (traversedKm - lastSample.distanceKm() > Math.max(5.0, intervalKm / 3.0)) {
            sampledPoints.add(new SampledPoint(finalPoint.lat(), finalPoint.lng(), traversedKm));
        }

        return sampledPoints;
    }

    private double haversineKm(double startLat, double startLng, double endLat, double endLng) {
        double latitudeDelta = Math.toRadians(endLat - startLat);
        double longitudeDelta = Math.toRadians(endLng - startLng);
        double startLatitude = Math.toRadians(startLat);
        double endLatitude = Math.toRadians(endLat);

        double a = Math.pow(Math.sin(latitudeDelta / 2), 2)
            + Math.cos(startLatitude) * Math.cos(endLatitude) * Math.pow(Math.sin(longitudeDelta / 2), 2);

        return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private double interpolate(double start, double end, double ratio) {
        return start + ((end - start) * ratio);
    }

    private String formatDistance(double distanceMeters) {
        long kilometers = Math.max(1, Math.round(distanceMeters / 1000.0));
        return kilometers + " km";
    }

    private String formatDuration(double durationSeconds) {
        long totalMinutes = Math.max(1, Math.round(durationSeconds / 60.0));
        long hours = totalMinutes / 60;
        long minutes = totalMinutes % 60;

        if (hours == 0) {
            return minutes + " mins";
        }
        if (minutes == 0) {
            return hours == 1 ? "1 hour" : hours + " hours";
        }
        return (hours == 1 ? "1 hour" : hours + " hours") + " " + minutes + " mins";
    }

    private String roundCoordinate(double value) {
        return String.format(Locale.US, "%.4f", value);
    }

    private record SampledPoint(double lat, double lng, double distanceKm) {
    }

    private record ScoredPlace(double distanceKm, PlaceDto place) {
    }

    private record LookupResult(SampledPoint sampledPoint, List<OverpassClient.NearbyPlace> nearbyPlaces) {
    }

    private record AggregatedPlaces(
        List<PlaceDto> restPoints,
        List<PlaceDto> fuelStations,
        List<PlaceDto> hotels,
        List<PlaceDto> touristPlaces
    ) {
    }
}
