package com.bits.fsad.purchase_request_system.entity;

import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "purchase_requests")
@Data
public class PurchaseRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "purchase_plan_id", nullable = false)
    private PurchasePlan purchasePlan;

    @ManyToOne
    @JoinColumn(name = "raised_by")
    private User raisedBy;

    @ManyToOne
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    private String requestNumber;
    private Double estimatedCost;
    private String justification;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;

    private String financeRemarks;
    private LocalDateTime raisedAt;
    private LocalDateTime reviewedAt;
}
