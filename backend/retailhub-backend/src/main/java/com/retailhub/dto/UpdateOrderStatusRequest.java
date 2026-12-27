
package com.retailhub.dto;

import com.retailhub.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(

        @NotNull
        OrderStatus status

) {
}
