package com.smartenergy.telemetry;

import com.smartenergy.security.SiteAccessAuthorizationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;

/** One-way operational broadcast with site-level authorization captured at subscription. */
@Service
public class TelemetryStreamService {

    private static final Logger log = LoggerFactory.getLogger(TelemetryStreamService.class);
    private final SiteAccessAuthorizationService authorizationService;
    private final List<Subscription> subscriptions = new CopyOnWriteArrayList<>();

    public TelemetryStreamService(SiteAccessAuthorizationService authorizationService) {
        this.authorizationService = authorizationService;
    }

    public SseEmitter subscribe(Authentication authentication) {
        Set<Long> allowedSites = authorizationService.isAdmin(authentication)
                ? Set.of()
                : authorizationService.getAuthorizedSiteIds(authentication);
        boolean admin = authorizationService.isAdmin(authentication);
        SseEmitter emitter = new SseEmitter(30 * 60 * 1000L);
        Subscription subscription = new Subscription(emitter, admin, allowedSites);
        subscriptions.add(subscription);
        emitter.onCompletion(() -> subscriptions.remove(subscription));
        emitter.onTimeout(() -> subscriptions.remove(subscription));
        emitter.onError(error -> subscriptions.remove(subscription));
        try {
            emitter.send(SseEmitter.event().name("connected").data(new ConnectionReceipt(Instant.now())));
        } catch (IOException exception) {
            subscriptions.remove(subscription);
            emitter.completeWithError(exception);
        }
        return emitter;
    }

    public void publish(TelemetryEventResponse event) {
        for (Subscription subscription : subscriptions) {
            if (!subscription.admin && (event.siteId() == null || !subscription.allowedSites.contains(event.siteId()))) {
                continue;
            }
            try {
                subscription.emitter.send(SseEmitter.event()
                        .name("telemetry")
                        .id(String.valueOf(event.eventId()))
                        .data(event));
            } catch (IOException | IllegalStateException exception) {
                subscriptions.remove(subscription);
                subscription.emitter.completeWithError(exception);
            }
        }
    }

    @Scheduled(fixedDelayString = "${app.streaming.heartbeat-ms:15000}")
    public void sendHeartbeats() {
        for (Subscription subscription : subscriptions) {
            try {
                subscription.emitter.send(SseEmitter.event().name("heartbeat").data(Instant.now()));
            } catch (IOException | IllegalStateException exception) {
                subscriptions.remove(subscription);
                subscription.emitter.completeWithError(exception);
            }
        }
    }

    int subscriptionCount() {
        return subscriptions.size();
    }

    private record Subscription(SseEmitter emitter, boolean admin, Set<Long> allowedSites) {}
    private record ConnectionReceipt(Instant connectedAtUtc) {}
}
