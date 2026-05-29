package com.bits.fsad.purchase_request_system.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "orders")
@Data
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String orderNumber;
    private String customerName;
    private String productDescription;
    private Integer orderQty;
    private LocalDate orderDate;
    private LocalDate deliveryDate;
    private String status;
}
