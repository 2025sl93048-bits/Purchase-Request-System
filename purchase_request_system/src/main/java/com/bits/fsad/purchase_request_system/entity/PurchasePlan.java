package com.bits.fsad.purchase_request_system.entity;

import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "purchase_plans")
@Data
public class PurchasePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "bom_item_id", nullable = false)
    private BomItem bomItem;

    @ManyToOne
    @JoinColumn(name = "created_by")
    private User createdBy;

    private Double plannedQty;
    private String supplier;
    private String remarks;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;

    private LocalDateTime createdAt;
}
