package com.kopeetearia.repository;

import com.kopeetearia.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // Standard CRUD methods are built-in (save, findAll, deleteById, etc.)
}