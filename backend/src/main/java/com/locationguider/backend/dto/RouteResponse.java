package com.locationguider.backend.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RouteResponse {

    private String distance;
    private String duration;
    private List<PlaceDto> tolls;
    private List<PlaceDto> restPoints;
    private List<PlaceDto> fuelStations;
    private List<PlaceDto> hotels;
    private List<PlaceDto> touristPlaces;
}
