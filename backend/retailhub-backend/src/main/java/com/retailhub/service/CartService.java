
package com.retailhub.service;

import com.retailhub.dto.CartItemResponse;
import com.retailhub.dto.CartResponse;

import com.retailhub.entity.Cart;
import com.retailhub.entity.CartItem;
import com.retailhub.entity.Product;
import com.retailhub.entity.User;

import com.retailhub.repository.CartItemRepository;
import com.retailhub.repository.CartRepository;
import com.retailhub.repository.ProductRepository;
import com.retailhub.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;

    // Constructor dependency injection
    public CartService(
            CartRepository cartRepository,
            UserRepository userRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository) {

        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
    }

    // 1. Find an existing cart or create a new one.
    @Transactional
    public Cart getOrCreateCart(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("Customer not found"));

        return cartRepository.findByUser_Id(userId)
                .orElseGet(() ->
                        cartRepository.save(new Cart(user)));
    }

    // 2. Add a product to the customer's cart.
    @Transactional
    public void addToCart(
            Long userId,
            Long productId,
            Integer quantity) {

        // Validate quantity.
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        // Find or create the customer's cart.
        Cart cart = getOrCreateCart(userId);

        // Find the requested product.
        Product product = productRepository.findById(productId)
                .orElseThrow(() ->
                        new RuntimeException("Product not found"));

        // Check product availability.
        if (!product.isActive()) {
            throw new IllegalStateException(
                    "This product is currently unavailable");
        }

        int availableStock = product.getStock() == null
                ? 0
                : product.getStock();

        // Check whether the product already exists in the cart.
        CartItem existingItem = cartItemRepository
                .findByCart_IdAndProduct_Id(
                        cart.getId(),
                        productId
                )
                .orElse(null);

        int newQuantity = quantity;

        if (existingItem != null) {
            newQuantity += existingItem.getQuantity();
        }

        // Validate available stock.
        if (newQuantity > availableStock) {
            throw new IllegalStateException(
                    "Insufficient stock. Available quantity: "
                            + availableStock);
        }

        // Update existing item or create a new item.
        if (existingItem != null) {

            existingItem.setQuantity(newQuantity);
            cartItemRepository.save(existingItem);

        } else {

            CartItem newItem = new CartItem(
                    cart,
                    product,
                    quantity
            );

            cartItemRepository.save(newItem);
        }
    }

    // 3. Retrieve the customer's cart.
    @Transactional(readOnly = true)
    public CartResponse getCart(Long userId) {

        // Find an existing cart without creating one.
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElse(null);

        // Return an empty cart if none exists.
        if (cart == null) {
            return new CartResponse(
                    null,
                    List.of(),
                    BigDecimal.ZERO
            );
        }

        // Convert database items into response DTOs.
        List<CartItemResponse> items =
                cartItemRepository.findAllByCart_Id(cart.getId())
                        .stream()
                        .map(item -> {

                            Product product = item.getProduct();

                            BigDecimal lineTotal =
                                    product.getPrice().multiply(
                                            BigDecimal.valueOf(
                                                    item.getQuantity()
                                            )
                                    );

                            return new CartItemResponse(
                                    product.getId(),
                                    product.getName(),
                                    product.getPrice(),
                                    product.getImageUrl(),
                                    item.getQuantity(),
                                    lineTotal
                            );
                        })
                        .toList();

        // Calculate the complete cart total.
        BigDecimal total = items.stream()
                .map(CartItemResponse::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(
                cart.getId(),
                items,
                total
        );
    }

    // 4. Update the quantity of a cart item.
    @Transactional
    public void updateCartItemQuantity(
            Long userId,
            Long productId,
            Integer quantity) {

        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() ->
                        new RuntimeException("Cart not found"));

        CartItem cartItem = cartItemRepository
                .findByCart_IdAndProduct_Id(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        Product product = cartItem.getProduct();

        if (!product.isActive()) {
            throw new IllegalStateException(
                    "This product is unavailable");
        }

        int availableStock = product.getStock() == null
                ? 0
                : product.getStock();

        if (quantity > availableStock) {
            throw new IllegalStateException(
                    "Insufficient stock. Available quantity: "
                            + availableStock);
        }

        cartItem.setQuantity(quantity);

        cartItemRepository.save(cartItem);
    }

    // 5. Remove one product from the customer's cart.
    @Transactional
    public void removeCartItem(Long userId, Long productId) {

        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() ->
                        new RuntimeException("Cart not found"));

        CartItem cartItem = cartItemRepository
                .findByCart_IdAndProduct_Id(
                        cart.getId(),
                        productId
                )
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        cartItemRepository.delete(cartItem);
    }

    // 6. Clear all products from the customer's cart.
    @Transactional
    public void clearCart(Long userId) {

        Cart cart = cartRepository.findByUser_Id(userId)
                .orElse(null);

        if (cart == null) {
            return;
        }

        cartItemRepository.deleteAllByCart_Id(cart.getId());
    }
}
