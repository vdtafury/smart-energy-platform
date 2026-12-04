package com.smartenergy.telemetry;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.smartenergy.equipment.Equipment;
import com.smartenergy.equipment.EquipmentRepository;
import com.smartenergy.meter.Meter;
import com.smartenergy.meter.MeterRepository;
import com.smartenergy.shared.DomainExceptions;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Adapter boundary for heterogeneous payloads. Business rules consume only the
 * canonical command returned here; providers never invoke alert rules directly.
 */
@Component
public class SourcePayloadNormalizer {

    private final MeterRepository meterRepository;
    private final EquipmentRepository equipmentRepository;
    private final ObjectMapper objectMapper;

    public SourcePayloadNormalizer(
            MeterRepository meterRepository,
            EquipmentRepository equipmentRepository,
            ObjectMapper objectMapper) {
        this.meterRepository = meterRepository;
        this.equipmentRepository = equipmentRepository;
        this.objectMapper = objectMapper;
    }

    public JsonNode csvRecord(String csv) {
        List<String> lines = csv.lines().filter(line -> !line.isBlank()).toList();
        if (lines.size() != 2) {
            throw new IllegalArgumentException("CSV ingestion expects exactly one header and one data record.");
        }
        List<String> headers = parseCsvLine(lines.get(0));
        List<String> values = parseCsvLine(lines.get(1));
        if (headers.size() != values.size() || headers.isEmpty()) {
            throw new IllegalArgumentException("CSV header and data record must have the same non-zero column count.");
        }
        ObjectNode result = objectMapper.createObjectNode();
        for (int index = 0; index < headers.size(); index++) {
            result.put(headers.get(index).trim(), values.get(index).trim());
        }
        return result;
    }

    public NormalizedTelemetryCommand normalize(TelemetrySource source, JsonNode payload) {
        if (payload == null || !payload.isObject()) {
            throw new IllegalArgumentException("Source payload must be a JSON object or one CSV record.");
        }
        if (!source.isActive() || !"STREAM".equals(source.getSourceMode())) {
            throw new IllegalArgumentException("Source is not active for streaming ingestion: " + source.getSourceId());
        }

        String sourceEventId = requiredText(payload, "event_id", "eventId", "id");
        String meterCode = optionalText(payload, "meter_code", "meterCode");
        Long meterId = meterCode != null && !meterCode.isBlank()
                ? resolveMeterByCode(meterCode).getId()
                : requiredLong(payload, "meter_id", "meterId", "meter");
        Meter meter = meterRepository.findById(meterId)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Meter not found: " + meterId));
        Equipment equipment = equipmentRepository.findById(meter.getEquipmentId())
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException(
                        "Equipment not found: " + meter.getEquipmentId()));

        if (source.getSiteId() != null && !source.getSiteId().equals(equipment.getSiteId())) {
            throw new IllegalArgumentException("Meter does not belong to the source adapter's registered site.");
        }
        if (meter.getSourceId() != null && !source.getSourceId().equals(meter.getSourceId())) {
            throw new IllegalArgumentException("Meter is registered to a different source adapter.");
        }

        return new NormalizedTelemetryCommand(
                sourceEventId,
                source.getSourceId(),
                meter.getId(),
                equipment.getSiteId(),
                equipment.getId(),
                requiredInstant(payload, "timestamp", "readingTimestampUtc", "recorded_at", "ts"),
                optionalDecimal(payload, "voltage", "voltageV", "v"),
                optionalDecimal(payload, "current", "currentA", "a"),
                optionalDecimal(payload, "power_w", "powerW", "power", "w"),
                requiredDecimal(payload, "energy_kwh", "energyKwh", "kwh", "consumption"));
    }

    NormalizedTelemetryCommand bestEffortCommand(String sourceId, JsonNode payload, String failure) {
        String eventId = optionalText(payload, "event_id", "eventId", "id");
        if (eventId == null || eventId.isBlank()) {
            eventId = "UNIDENTIFIED-" + UUID.randomUUID();
        }
        Long meterId = optionalLong(payload, "meter_id", "meterId", "meter");
        Long siteId = null;
        Long equipmentId = null;
        if (meterId != null) {
            Meter meter = meterRepository.findById(meterId).orElse(null);
            if (meter != null) {
                equipmentId = meter.getEquipmentId();
                Equipment equipment = equipmentRepository.findById(equipmentId).orElse(null);
                siteId = equipment != null ? equipment.getSiteId() : null;
            }
        }
        return new NormalizedTelemetryCommand(
                eventId, sourceId, meterId, siteId, equipmentId,
                optionalInstant(payload, "timestamp", "readingTimestampUtc", "recorded_at", "ts"),
                optionalDecimal(payload, "voltage", "voltageV", "v"),
                optionalDecimal(payload, "current", "currentA", "a"),
                optionalDecimal(payload, "power_w", "powerW", "power", "w"),
                optionalDecimal(payload, "energy_kwh", "energyKwh", "kwh", "consumption"));
    }

    private Meter resolveMeterByCode(String meterCode) {
        return meterRepository.findByMeterCode(meterCode)
                .orElseThrow(() -> new DomainExceptions.ResourceNotFoundException("Meter not found: " + meterCode));
    }

    private static JsonNode field(JsonNode payload, String... names) {
        if (payload == null) return null;
        for (String name : names) {
            JsonNode value = payload.get(name);
            if (value != null && !value.isNull()) return value;
        }
        return null;
    }

    private static String requiredText(JsonNode payload, String... names) {
        String value = optionalText(payload, names);
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Missing source field: " + String.join("/", names));
        }
        return value;
    }

    private static String optionalText(JsonNode payload, String... names) {
        JsonNode value = field(payload, names);
        return value == null ? null : value.asText();
    }

    private static Long requiredLong(JsonNode payload, String... names) {
        Long value = optionalLong(payload, names);
        if (value == null || value <= 0) {
            throw new IllegalArgumentException("Invalid positive meter identifier: " + String.join("/", names));
        }
        return value;
    }

    private static Long optionalLong(JsonNode payload, String... names) {
        String value = optionalText(payload, names);
        if (value == null || value.isBlank()) return null;
        try {
            return Long.valueOf(value);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private static BigDecimal requiredDecimal(JsonNode payload, String... names) {
        String value = requiredText(payload, names);
        try {
            return new BigDecimal(value);
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Invalid decimal source field: " + String.join("/", names));
        }
    }

    private static BigDecimal optionalDecimal(JsonNode payload, String... names) {
        String value = optionalText(payload, names);
        if (value == null || value.isBlank()) return null;
        try {
            return new BigDecimal(value);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private static java.time.Instant requiredInstant(JsonNode payload, String... names) {
        String value = requiredText(payload, names);
        try {
            OffsetDateTime parsed = OffsetDateTime.parse(value);
            if (!parsed.getOffset().equals(ZoneOffset.UTC)) {
                throw new IllegalArgumentException("Reading timestamp must use UTC (Z or +00:00).");
            }
            return parsed.toInstant();
        } catch (java.time.format.DateTimeParseException exception) {
            throw new IllegalArgumentException("Invalid ISO-8601 UTC reading timestamp.");
        }
    }

    private static java.time.Instant optionalInstant(JsonNode payload, String... names) {
        try {
            String value = optionalText(payload, names);
            return value == null || value.isBlank() ? null : requiredInstant(payload, names);
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    private static List<String> parseCsvLine(String line) {
        List<String> values = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean quoted = false;
        for (int index = 0; index < line.length(); index++) {
            char character = line.charAt(index);
            if (character == '"') {
                if (quoted && index + 1 < line.length() && line.charAt(index + 1) == '"') {
                    current.append('"');
                    index++;
                } else {
                    quoted = !quoted;
                }
            } else if (character == ',' && !quoted) {
                values.add(current.toString());
                current.setLength(0);
            } else {
                current.append(character);
            }
        }
        if (quoted) throw new IllegalArgumentException("Unclosed quoted CSV value.");
        values.add(current.toString());
        return values;
    }
}
