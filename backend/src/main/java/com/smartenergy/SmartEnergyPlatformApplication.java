package com.smartenergy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling
@SpringBootApplication
public class SmartEnergyPlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartEnergyPlatformApplication.class, args);
    }
}
