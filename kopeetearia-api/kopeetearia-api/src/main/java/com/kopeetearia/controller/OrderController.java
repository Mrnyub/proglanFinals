package com.kopeetearia.controller;

import com.kopeetearia.model.Order;
import com.kopeetearia.repository.OrderRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/kopeetearia-api")
@CrossOrigin(origins = "http://localhost:5173") // Allow React connection
public class OrderController {

    private final OrderRepository orderRepository;

    public OrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    // 1. ADD ORDER
    @PostMapping("/add-order")
    public ResponseEntity<Order> addOrder(@RequestBody Order order) {
        return ResponseEntity.ok(orderRepository.save(order));
    }

    // 2. GET ALL ORDERS (Fix: Returns plain List)
    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    // 3. UPDATE ORDER
    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @RequestBody Order updatedOrder) {
        return orderRepository.findById(id).map(order -> {
            order.setOrderName(updatedOrder.getOrderName());
            order.setPrice(updatedOrder.getPrice());
            order.setDiscounted(updatedOrder.isDiscounted()); // Uses Lombok getter
            
            orderRepository.save(order);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Order updated successfully");
            response.put("data", order);
            return ResponseEntity.ok(response);
        }).orElse(ResponseEntity.notFound().build());
    }

    // 4. DELETE ORDER
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        if (!orderRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        orderRepository.deleteById(id);
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Order deleted successfully");
        return ResponseEntity.ok(response);
    }

    // 5. GET TOTAL BILL
    @GetMapping("/total-bill")
    public ResponseEntity<Map<String, Object>> getTotalBill() {
        List<Order> orders = orderRepository.findAll();
        double totalRegular = 0;
        double totalDiscounted = 0;

        for (Order o : orders) {
            totalRegular += o.getPrice();
            totalDiscounted += o.isDiscounted() ? o.getPrice() * 0.95 : o.getPrice();
        }

        Map<String, Object> data = new HashMap<>();
        data.put("regularBillTotal", totalRegular);
        data.put("discountedBillTotal", totalDiscounted);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", data);

        return ResponseEntity.ok(response);
    }
}