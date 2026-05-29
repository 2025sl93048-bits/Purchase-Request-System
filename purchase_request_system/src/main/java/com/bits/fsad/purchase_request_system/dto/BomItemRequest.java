package com.bits.fsad.purchase_request_system.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class BomItemRequest {
    private Long orderId;
    private String materialCode;
    private String materialName;
    private Double requiredQty;
    private String unit;
    private LocalDate deadline;
}
