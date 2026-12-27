
package com.retailhub.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record ProductRequest(

        @NotBlank
        @Size(max = 150)
        String name,

        @Size(max = 500)
        String description,

        @NotNull
        @DecimalMin("0.01")
        @Digits(integer = 8, fraction = 2)
        BigDecimal price,

        @Size(max = 255)
        String imageUrl,

        @NotNull
        @PositiveOrZero
        Integer stock,

        @NotNull
        @Positive
        Long categoryId

) {
}
