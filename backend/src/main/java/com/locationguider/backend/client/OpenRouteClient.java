package com.locationguider.backend.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.locationguider.backend.config.LocationGuiderProperties;
import com.locationguider.backend.exception.ExternalServiceException;
import com.locationguider.backend.exception.RouteProcessingException;
import com.locationguider.backend.util.PolylineUtils;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

@Slf4j
@Component
@RequiredArgsConstructor
public class OpenRouteClient {

    private final WebClient openRouteWebClient;
    private final LocationGuiderProperties properties;

    public double[] getCoordinates(String location) {
        String apiKey = getApiKey();
        log.info("Resolving coordinates for input location {}", location);

        JsonNode response = openRouteWebClient.get()
            .uri(uriBuilder -> uriBuilder
                .path("/geocode/search")
                .queryParam("text", location)
                .queryParam("size", 1)
                .queryParam("boundary.country", "IN")
                .build())
            .header(HttpHeaders.AUTHORIZATION, apiKey)
            .exchangeToMono(clientResponse -> {
                log.info("Geocoding API response status for {}: {}", location, clientResponse.statusCode().value());
                if (clientResponse.statusCode().isError()) {
                    return clientResponse.bodyToMono(String.class)
                        .defaultIfEmpty("")
                        .flatMap(body -> Mono.error(new ExternalServiceException("OpenRouteService geocoding failed: " + body)));
                }
                return clientResponse.bodyToMono(JsonNode.class);
            })
            .block();

        JsonNode firstFeature = response != null && response.path("features").isArray() && response.path("features").size() > 0
            ? response.path("features").get(0)
            : null;

        if (firstFeature == null) {
            throw new RouteProcessingException("Invalid location provided");
        }

        JsonNode coordinates = firstFeature.path("geometry").path("coordinates");
        if (!coordinates.isArray() || coordinates.size() < 2) {
            throw new RouteProcessingException("Invalid location provided");
        }

        double[] resolvedCoordinates = new double[] {coordinates.get(0).asDouble(), coordinates.get(1).asDouble()};
        log.info("Resolved location {} to coordinates [lng={}, lat={}]", location, resolvedCoordinates[0], resolvedCoordinates[1]);
        return resolvedCoordinates;
    }

    public RouteDetails getRoute(double[] source, double[] destination) {
        String apiKey = getApiKey();
        log.info(
            "Requesting route for source coordinates [lng={}, lat={}] and destination coordinates [lng={}, lat={}]",
            source[0],
            source[1],
            destination[0],
            destination[1]
        );

        Map<String, Object> requestBody = Map.of(
            "coordinates", List.of(
                List.of(source[0], source[1]),
                List.of(destination[0], destination[1])
            ),
            "instructions", false,
            "elevation", false,
            "preference", "recommended"
        );

        JsonNode response = openRouteWebClient.post()
            .uri("/v2/directions/driving-car")
            .header(HttpHeaders.AUTHORIZATION, apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .bodyValue(requestBody)
            .exchangeToMono(clientResponse -> {
                log.info("Directions API response status: {}", clientResponse.statusCode().value());
                if (clientResponse.statusCode().isError()) {
                    return clientResponse.bodyToMono(String.class)
                        .defaultIfEmpty("")
                        .flatMap(body -> {
                            log.warn("OpenRouteService directions failed with status {} and body {}", clientResponse.statusCode().value(), body);
                            return Mono.error(new RouteProcessingException("Route not found"));
                        });
                }
                return clientResponse.bodyToMono(JsonNode.class);
            })
            .block();

        JsonNode firstRoute = response != null && response.path("routes").isArray() && response.path("routes").size() > 0
            ? response.path("routes").get(0)
            : null;

        if (firstRoute == null) {
            throw new RouteProcessingException("Route not found");
        }

        JsonNode summary = firstRoute.path("summary");
        double distanceMeters = summary.path("distance").asDouble();
        double durationSeconds = summary.path("duration").asDouble();

        if (distanceMeters <= 0 || durationSeconds <= 0) {
            throw new RouteProcessingException("Route not found");
        }

        List<Coordinate> routePoints = extractRoutePoints(firstRoute.path("geometry"));
        if (routePoints.size() < 2) {
            throw new RouteProcessingException("Route not found");
        }

        return new RouteDetails(distanceMeters, durationSeconds, routePoints);
    }

    public Coordinate geocode(String location) {
        double[] coordinates = getCoordinates(location);
        return new Coordinate(coordinates[1], coordinates[0]);
    }

    public RouteDetails fetchRoute(Coordinate source, Coordinate destination) {
        return getRoute(new double[] {source.lng(), source.lat()}, new double[] {destination.lng(), destination.lat()});
    }

    private List<Coordinate> extractRoutePoints(JsonNode geometryNode) {
        if (geometryNode.isTextual()) {
            List<Coordinate> coordinates = new ArrayList<>();
            for (double[] point : PolylineUtils.decode(geometryNode.asText())) {
                coordinates.add(new Coordinate(point[0], point[1]));
            }
            return coordinates;
        }

        if (geometryNode.isObject() && geometryNode.path("coordinates").isArray()) {
            List<Coordinate> coordinates = new ArrayList<>();
            for (JsonNode coordinateNode : geometryNode.path("coordinates")) {
                if (coordinateNode.isArray() && coordinateNode.size() >= 2) {
                    coordinates.add(new Coordinate(coordinateNode.get(1).asDouble(), coordinateNode.get(0).asDouble()));
                }
            }
            return coordinates;
        }

        return List.of();
    }

    private String getApiKey() {
        String apiKey = properties.getOpenRouteService().getApiKey();
        if (!StringUtils.hasText(apiKey)) {
            throw new RouteProcessingException("ORS_API_KEY is not configured. Set it before starting the backend.");
        }
        return apiKey;
    }

    public record Coordinate(double lat, double lng) {
    }

    public record RouteDetails(double distanceMeters, double durationSeconds, List<Coordinate> routePoints) {
    }
}
