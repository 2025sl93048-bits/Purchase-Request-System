package com.bits.fsad.purchase_request_system.repository;

import com.bits.fsad.purchase_request_system.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByStatus(String status);
}
