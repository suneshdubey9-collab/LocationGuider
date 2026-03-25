package com.locationguider.backend.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "location-guider")
public class LocationGuiderProperties {

    private final OpenRouteService openRouteService = new OpenRouteService();
    private final Overpass overpass = new Overpass();
    private final RouteSampling routeSampling = new RouteSampling();

    @Data
    public static class OpenRouteService {
        private String baseUrl = "https://api.openrouteservice.org";
        private String apiKey = "";
    }

    @Data
    public static class Overpass {
        private String baseUrl = "https://overpass-api.de/api";
        private int radiusMeters = 3000;
        private int maxItemsPerCategory = 8;
    }

    @Data
    public static class RouteSampling {
        private double intervalKm = 25.0;
    }
}
