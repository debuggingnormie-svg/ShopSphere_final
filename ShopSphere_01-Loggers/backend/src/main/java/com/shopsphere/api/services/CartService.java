package com.shopsphere.api.services;

import com.shopsphere.api.dto.requestDTO.AddToCartRequest;
import com.shopsphere.api.dto.requestDTO.UpdateCartItemRequest;
import com.shopsphere.api.dto.responseDTO.CartResponse;

public interface CartService {
    CartResponse getCart(Long userId);

    CartResponse addToCart(Long userId, AddToCartRequest request);

    CartResponse updateCartItem(Long userId, Long cartItemId, UpdateCartItemRequest request);

    CartResponse removeFromCart(Long userId, Long cartItemId);

    void clearCart(Long userId);
}
