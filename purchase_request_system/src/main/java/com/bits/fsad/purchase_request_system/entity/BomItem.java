package com.bits.fsad.purchase_request_system.entity;

import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "bom_items")
@Data
public class BomItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne
    @JoinColumn(name = "created_by")
    private User createdBy;

    private String materialCode;
    private String materialName;
    private Double requiredQty;
    private String unit;
    private LocalDate deadline;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;
}
