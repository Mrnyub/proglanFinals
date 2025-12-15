package com.kopeetearia.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // Auto-generates Getters, Setters, ToString
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "orders")
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String orderName;
    private double price;
    
    // Naming it 'discounted' ensures JSON sends { "discounted": true }
    // which matches your Frontend code: order.discounted
    private boolean discounted; 
}