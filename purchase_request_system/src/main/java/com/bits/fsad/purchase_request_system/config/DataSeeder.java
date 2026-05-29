package com.bits.fsad.purchase_request_system.config;

import com.bits.fsad.purchase_request_system.entity.Order;
import com.bits.fsad.purchase_request_system.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final OrderRepository orderRepository;

    @Override
    public void run(String... args) {
        if (orderRepository.count() > 0) return;

        orderRepository.saveAll(List.of(
            order("ORD-001", "ABC Industries", "Industrial Pumps", 50, LocalDate.of(2026, 6, 1), LocalDate.of(2026, 7, 15)),
            order("ORD-002", "XYZ Corp", "Control Panels", 20, LocalDate.of(2026, 6, 5), LocalDate.of(2026, 7, 30)),
            order("ORD-003", "Delta Manufacturing", "Heat Exchangers", 10, LocalDate.of(2026, 6, 10), LocalDate.of(2026, 8, 1)),
            order("ORD-004", "Sigma Enterprises", "Compressor Units", 30, LocalDate.of(2026, 6, 15), LocalDate.of(2026, 8, 20)),
            order("ORD-005", "Omega Ltd", "Piping Systems", 100, LocalDate.of(2026, 6, 20), LocalDate.of(2026, 9, 1))
        ));
    }

    private Order order(String number, String customer, String product, int qty, LocalDate orderDate, LocalDate deliveryDate) {
        Order o = new Order();
        o.setOrderNumber(number);
        o.setCustomerName(customer);
        o.setProductDescription(product);
        o.setOrderQty(qty);
        o.setOrderDate(orderDate);
        o.setDeliveryDate(deliveryDate);
        o.setStatus("ACTIVE");
        return o;
    }
}
