
package com.retailhub.service;

import com.retailhub.dto.OrderItemResponse;
import com.retailhub.dto.OrderResponse;
import com.retailhub.dto.PlaceOrderRequest;

import com.retailhub.entity.Cart;
import com.retailhub.entity.CartItem;
import com.retailhub.entity.CustomerOrder;
import com.retailhub.entity.OrderItem;
import com.retailhub.entity.Product;
import com.retailhub.entity.User;

import com.retailhub.enums.OrderStatus;
import com.retailhub.enums.PaymentMethod;

import com.retailhub.repository.CartItemRepository;
import com.retailhub.repository.CartRepository;
import com.retailhub.repository.CustomerOrderRepository;
import com.retailhub.repository.OrderItemRepository;
import com.retailhub.repository.ProductRepository;
import com.retailhub.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final CustomerOrderRepository customerOrderRepository;
    private final OrderItemRepository orderItemRepository;

    // Constructor dependency injection
    public OrderService(
            UserRepository userRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            CustomerOrderRepository customerOrderRepository,
            OrderItemRepository orderItemRepository) {

        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.customerOrderRepository = customerOrderRepository;
        this.orderItemRepository = orderItemRepository;
    }

    // 1. Place a Cash on Delivery order.
    @Transactional
    public OrderResponse placeOrder(
            Long userId,
            PlaceOrderRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Customer not found"
                        ));

        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Your cart is empty"
                        ));

        List<CartItem> cartItems =
                cartItemRepository.findAllByCart_Id(cart.getId());

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Your cart is empty"
            );
        }

        // Validate products and calculate order total.
        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {

            Product product = cartItem.getProduct();

            if (!product.isActive()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        product.getName() + " is unavailable"
                );
            }

            int stock = product.getStock() == null
                    ? 0
                    : product.getStock();

            if (cartItem.getQuantity() > stock) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Insufficient stock for " + product.getName()
                );
            }

            BigDecimal lineTotal =
                    product.getPrice().multiply(
                            BigDecimal.valueOf(cartItem.getQuantity())
                    );

            total = total.add(lineTotal);
        }

        // Create the order.
        CustomerOrder order = new CustomerOrder(
                user,
                total,
                OrderStatus.PENDING,
                PaymentMethod.COD,
                request.deliveryAddress().trim(),
                request.city().trim(),
                request.state().trim(),
                request.postalCode().trim(),
                request.phone().trim()
        );

        // Save using a separate effectively-final variable.
        CustomerOrder savedOrder =
                customerOrderRepository.save(order);

        // Create order item snapshots and reduce stock.
        List<OrderItem> orderItems = cartItems.stream()
                .map(cartItem -> {

                    Product product = cartItem.getProduct();

                    int quantity = cartItem.getQuantity();

                    BigDecimal unitPrice = product.getPrice();

                    BigDecimal lineTotal =
                            unitPrice.multiply(
                                    BigDecimal.valueOf(quantity)
                            );

                    OrderItem orderItem = new OrderItem(
                            savedOrder,
                            product,
                            product.getName(),
                            unitPrice,
                            quantity,
                            lineTotal
                    );

                    product.setStock(product.getStock() - quantity);

                    productRepository.save(product);

                    return orderItem;
                })
                .toList();

        orderItemRepository.saveAll(orderItems);

        // Clear the cart after successful order creation.
        cartItemRepository.deleteAllByCart_Id(cart.getId());

        return toResponse(savedOrder, orderItems);
    }

    // 2. Retrieve all orders belonging to a customer.
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long userId) {

        return customerOrderRepository
                .findAllByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 3. Retrieve one order belonging to a customer.
    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(Long orderId, Long userId) {

        CustomerOrder order = customerOrderRepository
                .findByIdAndUser_Id(orderId, userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found"
                        ));

        return toResponse(order);
    }

    // 4. Administrator: retrieve all customer orders.
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        return customerOrderRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 5. Administrator: update order status.
    @Transactional
    public OrderResponse updateOrderStatus(
            Long orderId,
            OrderStatus newStatus) {

        CustomerOrder order = customerOrderRepository
                .findById(orderId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found"
                        ));

        // Prevent processing the same status twice.
        if (order.getStatus() == newStatus) {
            return toResponse(order);
        }

        validateStatusTransition(order.getStatus(), newStatus);

        // Restore stock when an eligible order is cancelled.
        if (newStatus == OrderStatus.CANCELLED) {

            List<OrderItem> items =
                    orderItemRepository.findAllByCustomerOrder_Id(
                            order.getId()
                    );

            for (OrderItem item : items) {

                Product product = item.getProduct();

                int currentStock = product.getStock() == null
                        ? 0
                        : product.getStock();

                product.setStock(
                        currentStock + item.getQuantity()
                );

                productRepository.save(product);
            }
        }

        order.setStatus(newStatus);

        CustomerOrder updatedOrder =
                customerOrderRepository.save(order);

        return toResponse(updatedOrder);
    }

    // Validate the order status workflow.
    private void validateStatusTransition(
            OrderStatus current,
            OrderStatus next) {

        boolean allowed = switch (current) {

            case PENDING ->
                    next == OrderStatus.CONFIRMED
                    || next == OrderStatus.CANCELLED;

            case CONFIRMED ->
                    next == OrderStatus.PREPARING
                    || next == OrderStatus.CANCELLED;

            case PREPARING ->
                    next == OrderStatus.OUT_FOR_DELIVERY
                    || next == OrderStatus.CANCELLED;

            case OUT_FOR_DELIVERY ->
                    next == OrderStatus.DELIVERED;

            case DELIVERED, CANCELLED -> false;
        };

        if (!allowed) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid order status transition from "
                            + current + " to " + next
            );
        }
    }

    // Convert an order and its items into response DTOs.
    private OrderResponse toResponse(CustomerOrder order) {

        List<OrderItem> items =
                orderItemRepository.findAllByCustomerOrder_Id(
                        order.getId()
                );

        return toResponse(order, items);
    }

    private OrderResponse toResponse(
            CustomerOrder order,
            List<OrderItem> orderItems) {

        List<OrderItemResponse> itemResponses =
                orderItems.stream()
                        .map(item -> new OrderItemResponse(
                                item.getProduct().getId(),
                                item.getProductName(),
                                item.getUnitPrice(),
                                item.getQuantity(),
                                item.getLineTotal()
                        ))
                        .toList();

        return new OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getPaymentMethod(),
                order.getTotalAmount(),
                order.getDeliveryAddress(),
                order.getCity(),
                order.getState(),
                order.getPostalCode(),
                order.getPhone(),
                order.getCreatedAt(),
                itemResponses
        );
    }
}
