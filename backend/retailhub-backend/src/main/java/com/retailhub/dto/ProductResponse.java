
package com.retailhub.dto;

import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        String imageUrl,
        Integer stock,
        boolean active,
        CategoryResponse category
) {

    public record CategoryResponse(
            Long id,
            String name,
            String description
    ) {
    }
}
