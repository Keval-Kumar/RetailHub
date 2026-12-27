
package com.retailhub.repository;

import com.retailhub.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderItemRepository
        extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findAllByCustomerOrder_Id(Long orderId);
}
