package com.smartenergy.shared;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorResponse> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<ApiErrorResponse.FieldErrorItem> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> new ApiErrorResponse.FieldErrorItem(fe.getField(), fe.getDefaultMessage()))
                .toList();
        return build(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR",
                "Request validation failed.", request, fieldErrors);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiErrorResponse> handleIllegalArgument(
            IllegalArgumentException ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_ARGUMENT", ex.getMessage(), request, List.of());
    }

    @ExceptionHandler(DomainExceptions.ResourceNotFoundException.class)
    public ResponseEntity<ApiErrorResponse> handleNotFound(
            DomainExceptions.ResourceNotFoundException ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "RESOURCE_NOT_FOUND", ex.getMessage(), request, List.of());
    }

    @ExceptionHandler(DomainExceptions.ForbiddenSiteAccessException.class)
    public ResponseEntity<ApiErrorResponse> handleForbidden(
            DomainExceptions.ForbiddenSiteAccessException ex, HttpServletRequest request) {
        log.warn("event=site_access_denied path={} reason={}", request.getRequestURI(), ex.getMessage());
        return build(HttpStatus.FORBIDDEN, "SITE_ACCESS_DENIED", ex.getMessage(), request, List.of());
    }

    @ExceptionHandler(DomainExceptions.InvalidStateTransitionException.class)
    public ResponseEntity<ApiErrorResponse> handleConflict(
            DomainExceptions.InvalidStateTransitionException ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "INVALID_STATE_TRANSITION", ex.getMessage(), request, List.of());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiErrorResponse> handleUnhandled(Exception ex, HttpServletRequest request) {
        log.error("event=unhandled_error path={}", request.getRequestURI(), ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR",
                "An unexpected error occurred. Reference correlationId for support.", request, List.of());
    }

    private ResponseEntity<ApiErrorResponse> build(
            HttpStatus status, String code, String message,
            HttpServletRequest request, List<ApiErrorResponse.FieldErrorItem> fieldErrors) {
        String corr = MDC.get(CorrelationIdFilter.MDC_KEY);
        ApiErrorResponse body = new ApiErrorResponse(
                Instant.now(), status.value(), code, message,
                request.getRequestURI(), corr != null ? corr : "none", fieldErrors
        );
        return ResponseEntity.status(status).body(body);
    }
}
