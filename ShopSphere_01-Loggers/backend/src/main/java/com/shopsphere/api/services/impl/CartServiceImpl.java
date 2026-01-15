package com.shopsphere.api.services.impl;

import com.shopsphere.api.dto.requestDTO.AddToCartRequest;
import com.shopsphere.api.dto.requestDTO.UpdateCartItemRequest;
import com.shopsphere.api.dto.responseDTO.CartItemResponse;
import com.shopsphere.api.dto.responseDTO.CartResponse;
import com.shopsphere.api.entity.Cart;
import com.shopsphere.api.entity.CartItem;
import com.shopsphere.api.entity.Product;
import com.shopsphere.api.repositories.CartRepository;
import com.shopsphere.api.repositories.ProductRepository;
import com.shopsphere.api.services.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final com.shopsphere.api.services.InventoryService inventoryService;

    @Override
    public CartResponse getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse addToCart(Long userId, AddToCartRequest request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // Check Inventory
        int availableStock = inventoryService.getInventory(product.getProductId()).getQuantity();

        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(item -> item.getProductId().equals(request.getProductId()))
                .findFirst();

        int currentCartQuantity = existingItem.map(CartItem::getQuantity).orElse(0);
        int requestedTotal = currentCartQuantity + request.getQuantity();

        if (requestedTotal > availableStock) {
            throw new RuntimeException("Insufficient stock. Available: " + availableStock);
        }

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(requestedTotal);
        } else {
            CartItem newItem = CartItem.builder()
                    .productId(product.getProductId())
                    .name(product.getName())
                    .image(product.getPreviewImage())
                    .price(product.getBasePrice())
                    .quantity(request.getQuantity())
                    .build();
            cart.getItems().add(newItem);
        }

        updateCartTotal(cart);
        cartRepository.save(cart);
        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse updateCartItem(Long userId, Long cartItemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(userId);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(cartItemId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        // Check Inventory
        int availableStock = inventoryService.getInventory(item.getProductId()).getQuantity();

        if (request.getQuantity() > availableStock) {
            throw new RuntimeException("Insufficient stock. Available: " + availableStock);
        }

        item.setQuantity(request.getQuantity());
        updateCartTotal(cart);
        cartRepository.save(cart);
        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public CartResponse removeFromCart(Long userId, Long cartItemId) {
        Cart cart = getOrCreateCart(userId);
        boolean removed = cart.getItems().removeIf(item -> item.getId().equals(cartItemId));

        if (!removed) {
            throw new RuntimeException("Cart item not found or does not belong to this cart");
        }

        updateCartTotal(cart);
        cartRepository.save(cart);
        return mapToResponse(cart);
    }

    @Override
    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        updateCartTotal(cart);
        cartRepository.save(cart);
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setUserId(userId);
                    return cartRepository.save(cart);
                });
    }

    private void updateCartTotal(Cart cart) {
        double total = cart.getItems().stream()
                .mapToDouble(item -> item.getPrice() * item.getQuantity())
                .sum();
        cart.setTotalAmount(total);
    }

    private CartResponse mapToResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setId(cart.getId());
        response.setUserId(cart.getUserId());
        response.setTotalAmount(cart.getTotalAmount());
        response.setItems(cart.getItems().stream().map(this::mapItemToResponse).collect(Collectors.toList()));
        return response;
    }

    private CartItemResponse mapItemToResponse(CartItem item) {
        CartItemResponse response = new CartItemResponse();
        response.setId(item.getId());
        response.setProductId(item.getProductId());
        response.setName(item.getName());
        response.setImage(item.getImage());
        response.setPrice(item.getPrice());
        response.setQuantity(item.getQuantity());
        return response;
    }
}
