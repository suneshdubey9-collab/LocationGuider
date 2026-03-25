package com.locationguider.backend.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.locationguider.backend.config.LocationGuiderProperties;
import com.locationguider.backend.exception.ExternalServiceException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Slf4j
@Component
@RequiredArgsConstructor
public class OverpassClient {

    private final WebClient overpassWebClient;
    private final LocationGuiderProperties properties;

    public List<NearbyPlace> searchNearby(double lat, double lng) {
        log.info("Searching nearby route places around {}, {}", lat, lng);

        JsonNode response = overpassWebClient.post()
            .uri("/interpreter")
            .contentType(MediaType.TEXT_PLAIN)
            .bodyValue(buildQuery(lat, lng))
            .retrieve()
            .onStatus(HttpStatusCode::isError, clientResponse -> clientResponse.bodyToMono(String.class)
                .map(body -> new ExternalServiceException("Overpass API query failed: " + body)))
            .bodyToMono(JsonNode.class)
            .block();

        List<NearbyPlace> places = new ArrayList<>();
        if (response == null || !response.path("elements").isArray()) {
            return places;
        }

        for (JsonNode element : response.path("elements")) {
            JsonNode tags = element.path("tags");
            PlaceCategory category = determineCategory(tags);
            if (category == null) {
                continue;
            }

            double elementLat = element.has("lat") ? element.path("lat").asDouble() : element.path("center").path("lat").asDouble(Double.NaN);
            double elementLng = element.has("lon") ? element.path("lon").asDouble() : element.path("center").path("lon").asDouble(Double.NaN);
            if (Double.isNaN(elementLat) || Double.isNaN(elementLng)) {
                continue;
            }

            String name = tags.path("name").asText("");
            places.add(new NearbyPlace(name, category, elementLat, elementLng));
        }

        return places;
    }

    private String buildQuery(double lat, double lng) {
        int radius = properties.getOverpass().getRadiusMeters();
        return String.format(
            Locale.US,
            "[out:json][timeout:25];(" +
                "node(around:%1$d,%2$.6f,%3$.6f)[\"amenity\"=\"fuel\"];" +
                "way(around:%1$d,%2$.6f,%3$.6f)[\"amenity\"=\"fuel\"];" +
                "node(around:%1$d,%2$.6f,%3$.6f)[\"amenity\"=\"restaurant\"];" +
                "way(around:%1$d,%2$.6f,%3$.6f)[\"amenity\"=\"restaurant\"];" +
                "node(around:%1$d,%2$.6f,%3$.6f)[\"tourism\"=\"hotel\"];" +
                "way(around:%1$d,%2$.6f,%3$.6f)[\"tourism\"=\"hotel\"];" +
                "node(around:%1$d,%2$.6f,%3$.6f)[\"tourism\"=\"attraction\"];" +
                "way(around:%1$d,%2$.6f,%3$.6f)[\"tourism\"=\"attraction\"];" +
                ");out body center;",
            radius,
            lat,
            lng
        );
    }

    private PlaceCategory determineCategory(JsonNode tags) {
        String amenity = tags.path("amenity").asText("");
        String tourism = tags.path("tourism").asText("");

        if ("fuel".equalsIgnoreCase(amenity)) {
            return PlaceCategory.FUEL;
        }
        if ("restaurant".equalsIgnoreCase(amenity)) {
            return PlaceCategory.REST;
        }
        if ("hotel".equalsIgnoreCase(tourism)) {
            return PlaceCategory.HOTEL;
        }
        if ("attraction".equalsIgnoreCase(tourism)) {
            return PlaceCategory.TOURIST;
        }

        return null;
    }

    public record NearbyPlace(String name, PlaceCategory category, double lat, double lng) {
    }

    public enum PlaceCategory {
        REST,
        FUEL,
        HOTEL,
        TOURIST
    }
}
