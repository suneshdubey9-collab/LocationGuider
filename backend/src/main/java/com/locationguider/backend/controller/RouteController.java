package com.locationguider.backend.controller;

import com.locationguider.backend.dto.RouteRequest;
import com.locationguider.backend.dto.RouteResponse;
import com.locationguider.backend.service.RouteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/route")
@RequiredArgsConstructor
public class RouteController {

    private final RouteService routeService;

    @PostMapping("/details")
    public RouteResponse getRouteDetails(@Valid @RequestBody RouteRequest request) {
        log.info("Received route details request from {} to {}", request.getSource(), request.getDestination());
        return routeService.getRouteDetails(request);
    }
}
