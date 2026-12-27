package com.retailhub.dto;

import java.math.BigDecimal;

public record CartItemResponse(
        Long productId,
        String productName,
        BigDecimal unitPrice,
        String imageUrl,
        Integer quantity,
        BigDecimal lineTotal
) {
}