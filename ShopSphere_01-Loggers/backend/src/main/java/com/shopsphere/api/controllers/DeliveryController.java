package com.shopsphere.api.controllers;

import com.shopsphere.api.dto.requestDTO.LogisticsInfoRequest;
import com.shopsphere.api.dto.requestDTO.OrderStatusUpdateRequest;
import com.shopsphere.api.dto.responseDTO.OrderResponse;
import com.shopsphere.api.enums.OrderStatus;
import com.shopsphere.api.services.DeliveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/delivery")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DeliveryController {

    private final DeliveryService deliveryService;

    @PutMapping("/{orderId}/logistics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponse> updateLogistics(@PathVariable Long orderId,
            @RequestBody LogisticsInfoRequest request) {
        return ResponseEntity.ok(deliveryService.updateLogistics(orderId, request));
    }

    @PutMapping("/{orderId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderResponse> updateDeliveryStatus(@PathVariable Long orderId,
            @RequestBody OrderStatusUpdateRequest request) {
        return ResponseEntity.ok(deliveryService.updateStatus(orderId, request.getStatus()));
    }
}
