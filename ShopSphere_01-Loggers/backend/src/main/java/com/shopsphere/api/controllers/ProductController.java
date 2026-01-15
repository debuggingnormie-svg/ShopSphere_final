package com.shopsphere.api.controllers;

import com.shopsphere.api.dto.requestDTO.ProductRequest;
import com.shopsphere.api.dto.responseDTO.ProductResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

    private final com.shopsphere.api.services.ProductService productService;
    private final com.shopsphere.api.services.FileStorageService fileStorageService;
    private final com.shopsphere.api.services.InventoryService inventoryService;
    private final com.fasterxml.jackson.databind.ObjectMapper objectMapper;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        List<ProductResponse> products = productService.getAllProducts();
        products.forEach(this::populateInventoryData);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable String id) {
        return productService.getProductById(id)
                .map(product -> {
                    populateInventoryData(product);
                    return ResponseEntity.ok(product);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = { "multipart/form-data" })
    public ResponseEntity<ProductResponse> createProductWithImage(
            @RequestPart("product") String productJson,
            @RequestPart(value = "image", required = false) org.springframework.web.multipart.MultipartFile image)
            throws java.io.IOException {
        ProductRequest productRequest = objectMapper.readValue(productJson, ProductRequest.class);

        if (image != null && !image.isEmpty()) {
            String imagePath = fileStorageService.saveFile(image);
            productRequest.setPreviewImage(imagePath);
        }

        ProductResponse savedProduct = productService.saveProduct(productRequest);

        // Handle Inventory
        inventoryService.initializeInventory(savedProduct.getProductId(),
                productRequest.getStockLevel(),
                productRequest.getReorderThreshold());

        populateInventoryData(savedProduct);
        return ResponseEntity.ok(savedProduct);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<ProductResponse> saveProduct(@RequestBody ProductRequest productRequest) {
        ProductResponse savedProduct = productService.saveProduct(productRequest);

        // Handle Inventory
        inventoryService.initializeInventory(savedProduct.getProductId(),
                productRequest.getStockLevel(),
                productRequest.getReorderThreshold());

        populateInventoryData(savedProduct);
        return ResponseEntity.ok(savedProduct);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        productService.deleteProduct(id);
        inventoryService.deleteInventory(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> updateProduct(@PathVariable String id,
            @RequestBody ProductRequest productRequest) {
        ProductResponse updatedProduct = productService.updateProduct(id, productRequest);

        // Handle Inventory Update if provided
        if (productRequest.getStockLevel() != null || productRequest.getReorderThreshold() != null) {
            com.shopsphere.api.dto.requestDTO.StockUpdateRequest stockUpdate = new com.shopsphere.api.dto.requestDTO.StockUpdateRequest();
            stockUpdate.setQuantity(productRequest.getStockLevel());
            stockUpdate.setThreshold(productRequest.getReorderThreshold());
            inventoryService.updateInventory(id, stockUpdate);
        }

        populateInventoryData(updatedProduct);
        return ResponseEntity.ok(updatedProduct);
    }

    private void populateInventoryData(ProductResponse product) {
        try {
            var inventory = inventoryService.getInventory(product.getProductId());
            if (inventory != null) {
                product.setStockLevel(inventory.getQuantity());
                product.setReorderThreshold(inventory.getReorderThreshold());
            }
        } catch (Exception e) {
            // Log error but generally return product without stock if inventory fails?
            // Or set to 0. System default is 0/null in ResponseDTO.
            // For now, silent fail or set defaults.
            product.setStockLevel(0);
            product.setReorderThreshold(0);
        }
    }
}
