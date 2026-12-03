package com.smartenergy.telemetry;

import com.fasterxml.jackson.databind.JsonNode;
import com.smartenergy.ingestion.EnergyReadingService;
import com.smartenergy.security.SiteAccessAuthorizationService;
import com.smartenergy.shared.DomainExceptions;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;

@Service
public class SourceTelemetryService {

    private final TelemetrySourceRepository sourceRepository;
    private final TelemetryEventRepository eventRepository;
    private final SourcePayloadNormalizer normalizer;
    private final EnergyReadingService readingService;
    private final SiteAccessAuthorizationService authorizationService;
    private final TelemetryStreamService streamService;

    public SourceTelemetryService(
            TelemetrySourceRepository sourceRepository,
            TelemetryEventRepository eventRepository,
            SourcePayloadNormalizer normalizer,
            EnergyReadingService readingService,
            SiteAccessAuthorizationService authorizationService,
            TelemetryStreamService streamService) {
        this.sourceRepository = sourceRepository;
        this.eventRepository = eventRepository;
        this.normalizer = normalizer;
        this.readingService = readingService;
        this.authorizationService = authorizationService;
        this.streamService = streamService;
    }

    @Transactional
    public TelemetryEventResponse ingestJson(String sourceId, JsonNode payload, Authentication authentication) {
        TelemetrySource source = getRequiredSource(sourceId);
        authorizeSource(source, authentication);

        NormalizedTelemetryCommand command;
        try {
            command = normalizer.normalize(source, payload);
        } catch (IllegalArgumentException exception) {
            return persistRejected(normalizer.bestEffortCommand(sourceId, payload, exception.getMessage()),
                    exception.getMessage());
        }

        EnergyReadingService.IngestionOutcome outcome;
        try {
            outcome = readingService.ingest(
                    command.meterId(), command.readingTimestampUtc(), command.voltageV(), command.currentA(),
                    command.powerW(), command.energyKwh(), command.sourceId(), command.sourceEventId());
        } catch (IllegalArgumentException exception) {
            return persistRejected(command, exception.getMessage());
        }

        TelemetryEventStatus status = "CREATED".equals(outcome.status())
                ? TelemetryEventStatus.ACCEPTED
                : TelemetryEventStatus.DUPLICATE_IGNORED;
        String alertCodes = String.join(",", outcome.triggeredAlertCodes());
        TelemetryEvent saved = eventRepository.save(new TelemetryEvent(
                command, outcome.readingId(), status, null, alertCodes));
        TelemetryEventResponse response = TelemetryEventResponse.from(saved);
        publishAfterCommit(response);
        return response;
    }

    @Transactional
    public TelemetryEventResponse ingestCsv(String sourceId, String csv, Authentication authentication) {
        TelemetrySource source = getRequiredSource(sourceId);
        authorizeSource(source, authentication);
        final JsonNode payload;
        try {
            payload = normalizer.csvRecord(csv);
        } catch (IllegalArgumentException exception) {
            return persistRejected(
                    normalizer.bestEffortCommand(sourceId, null, exception.getMessage()), exception.getMessage());
        }
        return ingestNormalizedPayload(source, payload, authentication);
    }

    private TelemetryEventResponse ingestNormalizedPayload(
            TelemetrySource source, JsonNode payload, Authentication authentication) {
        NormalizedTelemetryCommand command;
        try {
            command = normalizer.normalize(source, payload);
        } catch (IllegalArgumentException exception) {
            return persistRejected(normalizer.bestEffortCommand(source.getSourceId(), payload, exception.getMessage()),
                    exception.getMessage());
        }
        return ingestCommand(command);
    }

    private TelemetryEventResponse ingestCommand(NormalizedTelemetryCommand command) {
        EnergyReadingService.IngestionOutcome outcome;
        try {
            outcome = readingService.ingest(
                    command.meterId(), command.readingTimestampUtc(), command.voltageV(), command.currentA(),
                    command.powerW(), command.energyKwh(), command.sourceId(), command.sourceEventId());
        } catch (IllegalArgumentException exception) {
            return persistRejected(command, exception.getMessage());
        }
        TelemetryEventStatus status = "CREATED".equals(outcome.status())
                ? TelemetryEventStatus.ACCEPTED
                : TelemetryEventStatus.DUPLICATE_IGNORED;
        TelemetryEvent saved = eventRepository.save(new TelemetryEvent(
                command, outcome.readingId(), status, null, String.join(",", outcome.triggeredAlertCodes())));
        TelemetryEventResponse response = TelemetryEventResponse.from(saved);
        publishAfterCommit(response);
        return response;
    }

    private TelemetryEventResponse persistRejected(NormalizedTelemetryCommand command, String reason) {
        String safeReason = reason == null || reason.isBlank() ? "Source payload normalization failed." : reason;
        TelemetryEvent saved = eventRepository.save(new TelemetryEvent(
                command, null, TelemetryEventStatus.REJECTED,
                safeReason.length() > 500 ? safeReason.substring(0, 500) : safeReason, ""));
        TelemetryEventResponse response = TelemetryEventResponse.from(saved);
        publishAfterCommit(response);
        return response;
    }

    private TelemetrySource getRequiredSource(String sourceId) {
        return sourceRepository.findById(sourceId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Telemetry source not found: " + sourceId));
    }

    private void authorizeSource(TelemetrySource source, Authentication authentication) {
        if (source.getSiteId() != null) {
            authorizationService.assertCanAccessSite(authentication, source.getSiteId());
        }
    }

    private void publishAfterCommit(TelemetryEventResponse response) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            streamService.publish(response);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                streamService.publish(response);
            }
        });
    }

    @Transactional(readOnly = true)
    public List<TelemetryEventResponse> recentEvents(Authentication authentication) {
        if (authorizationService.isAdmin(authentication)) {
            return eventRepository.findTop80ByOrderByEventIdDesc().stream().map(TelemetryEventResponse::from).toList();
        }
        var allowedSites = authorizationService.getAuthorizedSiteIds(authentication);
        if (allowedSites.isEmpty()) return List.of();
        return eventRepository.findTop80BySiteIdInOrderByEventIdDesc(allowedSites).stream()
                .map(TelemetryEventResponse::from).toList();
    }
}
