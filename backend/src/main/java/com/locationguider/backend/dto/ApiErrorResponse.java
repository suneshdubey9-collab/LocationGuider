package com.locationguider.backend.dto;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApiErrorResponse {

    private String message;
    private int status;
    private Instant timestamp;
    private String path;
}
