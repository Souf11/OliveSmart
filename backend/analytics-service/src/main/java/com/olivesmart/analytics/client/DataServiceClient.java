package com.olivesmart.analytics.client;

import com.olivesmart.analytics.dto.RemoteModel;
import com.olivesmart.analytics.dto.RemoteStats;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

/**
 * Client Feign vers le data-service (nom Eureka : {@code data-service}, port 8081).
 */
@FeignClient(name = "data-service")
public interface DataServiceClient {

    @GetMapping("/api/data/models")
    List<RemoteModel> getModels();

    @GetMapping("/api/data/predictions")
    List<Map<String, Object>> getPredictions(@RequestParam("limit") int limit);

    @GetMapping("/api/data/predictions")
    List<Map<String, Object>> getPredictionsByFarmer(
            @RequestParam("limit") int limit,
            @RequestParam(value = "farmerId", required = false) Long farmerId);

    @GetMapping("/api/parcelles")
    List<Map<String, Object>> getParcelles(
            @RequestParam(value = "farmerId", required = false) Long farmerId);

    @GetMapping("/api/data/stats")
    RemoteStats getStats();
}
