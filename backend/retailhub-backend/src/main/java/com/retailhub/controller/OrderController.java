
package com.retailhub.controller;

import com.retailhub.dto.OrderResponse;
import com.retailhub.dto.PlaceOrderRequest;
import com.retailhub.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    private Long getUserId(Jwt jwt) {
        Object claim = jwt.getClaims().get("userId");

        if (claim instanceof Number number) {
            return number.longValue();
        }

        throw new IllegalStateException(
                "Invalid user ID in authentication token");
    }

    // Place a new COD order.
    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PlaceOrderRequest request) {

        OrderResponse response = orderService.placeOrder(
                getUserId(jwt),
                request
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // View the logged-in customer's orders.
    @GetMapping
    public List<OrderResponse> getMyOrders(
            @AuthenticationPrincipal Jwt jwt) {

        return orderService.getMyOrders(getUserId(jwt));
    }

    // View one particular customer order.
    @GetMapping("/{orderId}")
    public OrderResponse getMyOrder(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long orderId) {

        return orderService.getMyOrder(
                orderId,
                getUserId(jwt)
        );
    }
}
