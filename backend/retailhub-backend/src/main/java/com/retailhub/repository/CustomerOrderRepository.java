
package com.retailhub.repository;

import com.retailhub.entity.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository
        extends JpaRepository<CustomerOrder, Long> {

    List<CustomerOrder> findAllByUser_IdOrderByCreatedAtDesc(
            Long userId
    );

    Optional<CustomerOrder> findByIdAndUser_Id(
            Long orderId,
            Long userId
    );

    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
}
