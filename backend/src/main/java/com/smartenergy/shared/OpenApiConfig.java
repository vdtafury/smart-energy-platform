package com.smartenergy.shared;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI smartEnergyOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Smart Energy Management System — Operational API (ASE)")
                        .version("v1")
                        .description("Operational REST APIs for Sites, Equipment, Meters, Idempotent Reading Ingestion, Rule Engine, Alerts, and Site-Isolated RBAC."))
                .addSecurityItem(new SecurityRequirement().addList("basicAuth"))
                .components(new Components().addSecuritySchemes("basicAuth",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("basic")));
    }
}
