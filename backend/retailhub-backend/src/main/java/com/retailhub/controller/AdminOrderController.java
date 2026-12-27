
package com.retailhub.controller;

import com.retailhub.dto.OrderResponse;
import com.retailhub.dto.UpdateOrderStatusRequest;
import com.retailhub.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // View all customer orders.
    @GetMapping
    public List<OrderResponse> getAllOrders() {
        return orderService.getAllOrders();
    }

    // Update an order's delivery status.
    @PatchMapping("/{orderId}/status")
    public OrderResponse updateOrderStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request) {

        return orderService.updateOrderStatus(
                orderId,
                request.status()
        );
    }
}
