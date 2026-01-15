package com.shopsphere.api.dto.responseDTO;

import lombok.Data;
import java.util.List;

@Data
public class CartResponse {
    private Long id;
    private Long userId;
    private List<CartItemResponse> items;
    private Double subtotal;
    private Double tax;
    private Double shipping;
    private Double totalAmount;
}
