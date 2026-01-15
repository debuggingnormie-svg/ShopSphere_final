package com.shopsphere.api.dto.responseDTO;

import lombok.Data;

@Data
public class CartItemResponse {
    private Long id;
    private String productId;
    private String name;
    private String image;
    private Integer quantity;
    private Double price;
}
