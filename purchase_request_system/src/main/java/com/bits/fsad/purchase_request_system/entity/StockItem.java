package com.bits.fsad.purchase_request_system.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_items")
@Data
public class StockItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "bom_item_id", nullable = false)
    private BomItem bomItem;

    @ManyToOne
    @JoinColumn(name = "updated_by")
    private User updatedBy;

    private Double availableStock;
    private Double shortfall;
    private String remarks;
    private LocalDateTime updatedAt;
}
