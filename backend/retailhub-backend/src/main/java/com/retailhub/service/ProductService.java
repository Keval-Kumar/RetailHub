
package com.retailhub.service;

import com.retailhub.dto.ProductRequest;
import com.retailhub.dto.ProductResponse;

import com.retailhub.entity.Category;
import com.retailhub.entity.Product;

import com.retailhub.repository.CategoryRepository;
import com.retailhub.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    // Customer: retrieve active products.
    @Transactional(readOnly = true)
    public List<ProductResponse> getActiveProducts() {

        return productRepository.findAllByActiveTrue()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Customer: retrieve one active product.
    @Transactional(readOnly = true)
    public ProductResponse getActiveProductById(Long id) {

        Product product = findProduct(id);

        if (!product.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
            );
        }

        return convertToResponse(product);
    }

    // Admin: retrieve all products, including inactive products.
    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // Admin: add a new product.
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {

        Category category = findCategory(request.categoryId());

        Product product = new Product(
                request.name().trim(),
                request.description(),
                request.price(),
                request.stock(),
                request.imageUrl(),
                category
        );

        product.setActive(true);

        Product savedProduct = productRepository.save(product);

        return convertToResponse(savedProduct);
    }

    // Admin: edit an existing product and its stock.
    @Transactional
    public ProductResponse updateProduct(
            Long productId,
            ProductRequest request) {

        Product product = findProduct(productId);
        Category category = findCategory(request.categoryId());

        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setStock(request.stock());
        product.setImageUrl(request.imageUrl());
        product.setCategory(category);

        Product updatedProduct = productRepository.save(product);

        return convertToResponse(updatedProduct);
    }

    // Admin: deactivate a product without deleting historical records.
    @Transactional
    public void deactivateProduct(Long productId) {

        Product product = findProduct(productId);

        product.setActive(false);

        productRepository.save(product);
    }

    private Product findProduct(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        ));
    }

    private Category findCategory(Long categoryId) {

        return categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Category not found"
                        ));
    }

    // Convert database entity into frontend response DTO.
    private ProductResponse convertToResponse(Product product) {

        ProductResponse.CategoryResponse categoryResponse =
                new ProductResponse.CategoryResponse(
                        product.getCategory().getId(),
                        product.getCategory().getName(),
                        product.getCategory().getDescription()
                );

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getStock(),
                product.isActive(),
                categoryResponse
        );
    }
}
