
package com.retailhub.dto;

import com.retailhub.enums.OrderStatus;
import com.retailhub.enums.PaymentMethod;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long orderId,
        OrderStatus status,
        PaymentMethod paymentMethod,
        BigDecimal totalAmount,
        String deliveryAddress,
        String city,
        String state,
        String postalCode,
        String phone,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {
}
