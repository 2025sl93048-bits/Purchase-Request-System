package com.bits.fsad.purchase_request_system.dto;

import lombok.Data;

@Data
public class StockMatchRequest {
    private Long bomItemId;
    private Double availableStock;
    private String remarks;
}
