package com.smartenergy.telemetry;

import com.fasterxml.jackson.databind.JsonNode;
import com.smartenergy.security.SiteAccessAuthorizationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sources")
@Tag(name = "Multi-Source Telemetry", description = "Heterogeneous source adapters, durable normalized outcomes, and scoped SSE")
public class SourceTelemetryController {

    private final TelemetrySourceRepository sourceRepository;
    private final SourceTelemetryService telemetryService;
    private final SiteAccessAuthorizationService authorizationService;
    private final TelemetryStreamService streamService;

    public SourceTelemetryController(
            TelemetrySourceRepository sourceRepository,
            SourceTelemetryService telemetryService,
            SiteAccessAuthorizationService authorizationService,
            TelemetryStreamService streamService) {
        this.sourceRepository = sourceRepository;
        this.telemetryService = telemetryService;
        this.authorizationService = authorizationService;
        this.streamService = streamService;
    }

    @GetMapping
    @Operation(summary = "List source adapters visible to the authenticated user's site scope")
    public List<TelemetrySourceResponse> listSources(Authentication authentication) {
        return sourceRepository.findAll().stream()
                .filter(source -> source.getSiteId() == null
                        || authorizationService.isAdmin(authentication)
                        || authorizationService.getAuthorizedSiteIds(authentication).contains(source.getSiteId()))
                .map(TelemetrySourceResponse::from)
                .toList();
    }

    @GetMapping("/events")
    @Operation(summary = "Return the latest durable normalized source outcomes for initial load and polling fallback")
    public List<TelemetryEventResponse> recentEvents(Authentication authentication) {
        return telemetryService.recentEvents(authentication);
    }

    @GetMapping(value = "/events/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Subscribe to post-commit telemetry events over Server-Sent Events")
    public SseEmitter stream(Authentication authentication) {
        return streamService.subscribe(authentication);
    }

    @PostMapping(value = "/{sourceId}/events", consumes = MediaType.APPLICATION_JSON_VALUE)
    @Operation(summary = "Normalize and ingest one JSON or compact-JSON source event, including labelled archive replay")
    public ResponseEntity<TelemetryEventResponse> ingestJson(
            @PathVariable String sourceId,
            @RequestBody JsonNode payload,
            Authentication authentication) {
        return response(telemetryService.ingestJson(sourceId, payload, authentication));
    }

    @PostMapping(value = "/{sourceId}/events", consumes = "text/csv")
    @Operation(summary = "Normalize and ingest one SCADA or archived smart-meter CSV record")
    public ResponseEntity<TelemetryEventResponse> ingestCsv(
            @PathVariable String sourceId,
            @RequestBody String payload,
            Authentication authentication) {
        return response(telemetryService.ingestCsv(sourceId, payload, authentication));
    }

    private static ResponseEntity<TelemetryEventResponse> response(TelemetryEventResponse event) {
        HttpStatus status = switch (event.status()) {
            case ACCEPTED -> HttpStatus.CREATED;
            case DUPLICATE_IGNORED -> HttpStatus.OK;
            case REJECTED -> HttpStatus.BAD_REQUEST;
        };
        return ResponseEntity.status(status).body(event);
    }
}
