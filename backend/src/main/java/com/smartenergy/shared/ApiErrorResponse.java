package com.smartenergy.shared;

import java.time.Instant;
import java.util.List;

public record ApiErrorResponse(
        Instant timestampUtc,
        int status,
        String error,
        String message,
        String path,
        String correlationId,
        List<FieldErrorItem> fieldErrors
) {
    public record FieldErrorItem(String field, String reason) {}
}
