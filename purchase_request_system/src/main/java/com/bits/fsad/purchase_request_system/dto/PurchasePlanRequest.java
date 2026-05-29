package com.bits.fsad.purchase_request_system.dto;

import lombok.Data;

@Data
public class PurchasePlanRequest {
    private Long bomItemId;
    private Double plannedQty;
    private String supplier;
    private String remarks;
}
