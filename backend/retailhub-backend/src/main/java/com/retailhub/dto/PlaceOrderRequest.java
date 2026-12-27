
package com.retailhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PlaceOrderRequest(

        @NotBlank
        @Size(max = 500)
        String deliveryAddress,

        @NotBlank
        @Size(max = 100)
        String city,

        @NotBlank
        @Size(max = 100)
        String state,

        @NotBlank
        @Size(min = 5, max = 10)
        String postalCode,

        @NotBlank
        @Size(max = 20)
        String phone

) {
}
