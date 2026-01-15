package com.shopsphere.api.services;

import com.shopsphere.api.dto.requestDTO.LogisticsInfoRequest;
import com.shopsphere.api.dto.responseDTO.OrderResponse;
import com.shopsphere.api.enums.OrderStatus;

public interface DeliveryService {
    OrderResponse updateLogistics(Long orderId, LogisticsInfoRequest request);

    OrderResponse updateStatus(Long orderId, OrderStatus status);
}
