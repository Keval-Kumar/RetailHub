
package com.retailhub.controller;

import com.retailhub.dto.AddCartItemRequest;
import com.retailhub.dto.UpdateCartItemRequest;
import com.retailhub.dto.CartResponse;
import com.retailhub.service.CartService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Extract customer ID from the authenticated JWT.
    private Long getUserId(Jwt jwt) {

        Object userIdClaim = jwt.getClaims().get("userId");

        if (userIdClaim instanceof Number number) {
            return number.longValue();
        }

        throw new IllegalStateException(
                "Invalid user ID in authentication token");
    }

    // 1. Retrieve the customer's cart.
    @GetMapping
    public CartResponse getCart(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        return cartService.getCart(userId);
    }

    // 2. Add a product to the cart.
    @PostMapping("/items")
    public CartResponse addToCart(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AddCartItemRequest request) {

        Long userId = getUserId(jwt);

        cartService.addToCart(
                userId,
                request.productId(),
                request.quantity()
        );

        return cartService.getCart(userId);
    }

    // 3. Update product quantity.
    @PutMapping("/items/{productId}")
    public CartResponse updateCartItem(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateCartItemRequest request) {

        Long userId = getUserId(jwt);

        cartService.updateCartItemQuantity(
                userId,
                productId,
                request.quantity()
        );

        return cartService.getCart(userId);
    }

    // 4. Remove a product from the cart.
    @DeleteMapping("/items/{productId}")
    public CartResponse removeCartItem(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long productId) {

        Long userId = getUserId(jwt);

        cartService.removeCartItem(userId, productId);

        return cartService.getCart(userId);
    }

    // 5. Clear the complete cart.
    @DeleteMapping
    public CartResponse clearCart(
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = getUserId(jwt);

        cartService.clearCart(userId);

        return cartService.getCart(userId);
    }
}
