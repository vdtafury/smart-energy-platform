package com.smartenergy.telemetry;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Executes the real Spring MVC → service → rules → Flyway/PostgreSQL path.
 * Disabled by default so pure unit-test runs do not require a database; CI sets
 * RUN_POSTGRES_INTEGRATION_TESTS=true with a PostgreSQL 16 service.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=${TEST_DATABASE_URL:jdbc:postgresql://localhost:5432/smart_energy_test}",
        "spring.datasource.username=${TEST_DATABASE_USERNAME:postgres}",
        "spring.datasource.password=${TEST_DATABASE_PASSWORD:postgres}",
        "app.seed.demo-users=true",
        "app.seed.admin-password=${TEST_ADMIN_PASSWORD:test-only-admin-password}",
        "app.seed.site-user-password=${TEST_SITE_USER_PASSWORD:test-only-site-password}"
})
@AutoConfigureMockMvc
@EnabledIfEnvironmentVariable(named = "RUN_POSTGRES_INTEGRATION_TESTS", matches = "true")
class MultiSourceEndToEndIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired JdbcTemplate jdbcTemplate;
    @Value("${app.seed.admin-password}") String adminPassword;
    @Value("${app.seed.site-user-password}") String siteUserPassword;

    @Test
    @DisplayName("JSON + compact JSON + CSV persist canonical readings, alerts, retries, rejection, RBAC and lifecycle")
    void completeOperationalPathSurvivesIndependentRequests() throws Exception {
        String timestamp = "2026-12-03T18:00:00Z";
        JsonNode cairoPayload = objectMapper.readTree("""
                {
                  "event_id": "CAI-E2E-001",
                  "meter_id": 101,
                  "timestamp": "2026-12-03T18:00:00Z",
                  "energy_kwh": 19.25,
                  "power_w": 77000,
                  "voltage": 400,
                  "current": 192.5
                }
                """);

        mockMvc.perform(get("/api/v1/workspace"))
                .andExpect(status().isUnauthorized());

        JsonNode accepted = objectMapper.readTree(mockMvc.perform(post("/api/v1/sources/cairo-https/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(cairoPayload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.sourceId").value("cairo-https"))
                .andExpect(jsonPath("$.triggeredAlertCodes[0]").isNotEmpty())
                .andReturn().getResponse().getContentAsByteArray());
        long readingId = accepted.get("readingId").asLong();
        String alertCode = accepted.get("triggeredAlertCodes").get(0).asText();

        mockMvc.perform(post("/api/v1/sources/cairo-https/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsBytes(cairoPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DUPLICATE_IGNORED"))
                .andExpect(jsonPath("$.readingId").value(readingId));

        String negative = objectMapper.writeValueAsString(cairoPayload).replace("19.25", "-0.5")
                .replace("18:00:00Z", "18:15:00Z").replace("CAI-E2E-001", "CAI-E2E-NEG");
        mockMvc.perform(post("/api/v1/sources/cairo-https/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON).content(negative))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value("REJECTED"))
                .andExpect(jsonPath("$.rejectionReason").value(org.hamcrest.Matchers.containsString("energyKwh")));

        String alexandria = """
                {"id":"ALX-E2E-001","meter":105,"ts":"2026-12-03T18:00:00Z",
                 "kwh":13.6,"w":54400,"v":390,"a":139.49}
                """;
        mockMvc.perform(post("/api/v1/sources/alex-edge/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON).content(alexandria))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.meterId").value(105));

        String gizaCsv = """
                event_id,meter_code,recorded_at,consumption,power,voltage,current
                GIZ-E2E-001,MTR-108,2026-12-03T18:00:00Z,7.25,29000,395,73.42
                """;
        mockMvc.perform(post("/api/v1/sources/giza-scada/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType("text/csv").content(gizaCsv))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.meterId").value(108));

        JsonNode readings = objectMapper.readTree(mockMvc.perform(get("/api/v1/readings")
                        .with(httpBasic("admin", adminPassword))
                        .param("meterId", "101").param("size", "100"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray());
        List<JsonNode> matchingNaturalKeys = new ArrayList<>();
        readings.get("content").forEach(reading -> {
            if (timestamp.equals(reading.get("readingTimestampUtc").asText())) {
                matchingNaturalKeys.add(reading);
            }
        });
        assertThat(matchingNaturalKeys).hasSize(1);
        assertThat(readings.get("content")).noneSatisfy(reading ->
                assertThat(reading.get("readingTimestampUtc").asText()).isEqualTo("2026-12-03T18:15:00Z"));

        JsonNode events = objectMapper.readTree(mockMvc.perform(get("/api/v1/sources/events")
                        .with(httpBasic("admin", adminPassword)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray());
        assertThat(events).anySatisfy(event -> assertThat(event.get("status").asText()).isEqualTo("DUPLICATE_IGNORED"));
        assertThat(events).anySatisfy(event -> assertThat(event.get("status").asText()).isEqualTo("REJECTED"));
        assertThat(events).anySatisfy(event -> assertThat(event.get("sourceId").asText()).isEqualTo("alex-edge"));
        assertThat(events).anySatisfy(event -> assertThat(event.get("sourceId").asText()).isEqualTo("giza-scada"));

        JsonNode alertPage = objectMapper.readTree(mockMvc.perform(get("/api/v1/alerts")
                        .with(httpBasic("admin", adminPassword)).param("size", "100"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray());
        JsonNode alert = findByCode(alertPage.get("content"), alertCode);
        long alertId = alert.get("alertId").asLong();

        mockMvc.perform(post("/api/v1/alerts/{id}/acknowledge", alertId)
                        .with(httpBasic("admin", adminPassword)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACKNOWLEDGED"));
        mockMvc.perform(post("/api/v1/alerts/{id}/resolve", alertId)
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"resolutionNote\":\"Integration test resolution\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"));

        // A fresh HTTP request verifies persisted state rather than browser memory.
        JsonNode persistedAlerts = objectMapper.readTree(mockMvc.perform(get("/api/v1/alerts")
                        .with(httpBasic("admin", adminPassword)).param("siteId", "1"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray());
        assertThat(findByCode(persistedAlerts.get("content"), alertCode).get("status").asText())
                .isEqualTo("RESOLVED");
        mockMvc.perform(post("/api/v1/alerts/{id}/acknowledge", alertId)
                        .with(httpBasic("admin", adminPassword)))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/workspace").with(httpBasic("cairo_operator", siteUserPassword)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("SITE_USER"))
                .andExpect(jsonPath("$.sites.length()").value(1))
                .andExpect(jsonPath("$.sites[0].siteId").value(1))
                .andExpect(jsonPath("$.events[?(@.siteId == 2)]").isEmpty())
                .andExpect(jsonPath("$.events[?(@.siteId == 3)]").isEmpty());
        mockMvc.perform(post("/api/v1/sources/alex-edge/events")
                        .with(httpBasic("cairo_operator", siteUserPassword))
                        .contentType(MediaType.APPLICATION_JSON).content(alexandria))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("Measured archive adapters preserve provenance, null channels, original UTC and interval alert policies")
    void measuredArchiveReplayUsesTheSameOperationalPipeline() throws Exception {
        String uci = """
                {"event_id":"UCI-20061216T164500Z-MAIN","meter_id":201,
                 "timestamp":"2006-12-16T16:45:00Z","voltage":"230.980","current":"33.200",
                 "power_w":"7706.000","energy_kwh":"0.1284333333333333333333333333"}
                """;
        mockMvc.perform(post("/api/v1/sources/uci-sceaux-json/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON).content(uci))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sourceId").value("uci-sceaux-json"))
                .andExpect(jsonPath("$.siteId").value(4))
                .andExpect(jsonPath("$.readingTimestampUtc").value("2006-12-16T16:45:00Z"))
                .andExpect(jsonPath("$.voltageV").value(230.980))
                .andExpect(jsonPath("$.triggeredAlertCodes[0]").isNotEmpty());

        String london = """
                event_id,meter_code,timestamp,energy_kwh
                LCL-MAC000002-2012-12-10T00:30:00Z,LCL-MAC000002,2012-12-10T00:30:00Z,0.204
                """;
        mockMvc.perform(post("/api/v1/sources/london-lcl-csv/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType("text/csv").content(london))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.meterId").value(301))
                .andExpect(jsonPath("$.siteId").value(5))
                .andExpect(jsonPath("$.energyKwh").value(0.204))
                .andExpect(jsonPath("$.powerW").doesNotExist())
                .andExpect(jsonPath("$.voltageV").doesNotExist())
                .andExpect(jsonPath("$.currentA").doesNotExist())
                .andExpect(jsonPath("$.triggeredAlertCodes").isEmpty());
        mockMvc.perform(post("/api/v1/sources/london-lcl-csv/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType("text/csv").content(london))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DUPLICATE_IGNORED"));

        String ausgrid = """
                {"id":"AUS-25-2010-06-30T21:00:00Z-LOAD","meter":403,
                 "ts":"2010-06-30T21:00:00Z","w":"4801.0000","kwh":"4.8010"}
                """;
        mockMvc.perform(post("/api/v1/sources/ausgrid-nsw-json/events")
                        .with(httpBasic("admin", adminPassword))
                        .contentType(MediaType.APPLICATION_JSON).content(ausgrid))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.siteId").value(6))
                .andExpect(jsonPath("$.voltageV").doesNotExist())
                .andExpect(jsonPath("$.currentA").doesNotExist())
                .andExpect(jsonPath("$.triggeredAlertCodes[0]").isNotEmpty());

        mockMvc.perform(get("/api/v1/workspace").with(httpBasic("admin", adminPassword)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sites.length()").value(6))
                .andExpect(jsonPath("$.meters.length()").value(36))
                .andExpect(jsonPath("$.sources[6].sourceId").value("uci-sceaux-json"))
                .andExpect(jsonPath("$.sources[6].measurementOrigin").value("MEASURED_ARCHIVE"))
                .andExpect(jsonPath("$.sources[5].licenseName").value("CC BY 4.0"))
                .andExpect(jsonPath("$.sources[1].sourceTimezone").value("Australia/Sydney"));

        mockMvc.perform(get("/api/v1/workspace").with(httpBasic("cairo_operator", siteUserPassword)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.events[?(@.siteId == 4)]").isEmpty())
                .andExpect(jsonPath("$.events[?(@.siteId == 5)]").isEmpty())
                .andExpect(jsonPath("$.events[?(@.siteId == 6)]").isEmpty());
    }

    @Test
    @DisplayName("DW reconciliation inserts and idempotently upserts without PL/pgSQL ambiguity")
    void reconciliationFunctionExecutesRealInsertAndUpsert() {
        String batchId = "TEST-RECONCILIATION-UPSERT";
        jdbcTemplate.update("DELETE FROM dw.reconciliation_runs WHERE batch_id = ?", batchId);

        for (int invocation = 0; invocation < 2; invocation++) {
            Map<String, Object> result = jdbcTemplate.queryForMap(
                    "SELECT * FROM dw.fn_run_reconciliation(?, ?, ?, ?, ?)",
                    batchId,
                    Timestamp.from(Instant.parse("2026-12-03T00:00:00Z")),
                    Timestamp.from(Instant.parse("2026-12-03T00:15:00Z")),
                    0, BigDecimal.ZERO);
            assertThat(result.get("batch_id")).isEqualTo(batchId);
            assertThat(result.get("count_diff")).isEqualTo(0);
            assertThat(result.get("status")).isEqualTo("MATCHED");
        }

        Integer runs = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM dw.reconciliation_runs WHERE batch_id = ?", Integer.class, batchId);
        assertThat(runs).isEqualTo(1);
    }

    private static JsonNode findByCode(JsonNode content, String alertCode) {
        for (JsonNode item : content) {
            if (alertCode.equals(item.get("alertCode").asText())) return item;
        }
        throw new AssertionError("Alert not found: " + alertCode);
    }
}
