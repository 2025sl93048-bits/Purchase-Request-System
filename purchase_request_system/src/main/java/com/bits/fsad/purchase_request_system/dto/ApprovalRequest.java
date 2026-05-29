package com.bits.fsad.purchase_request_system.dto;

import lombok.Data;

@Data
public class ApprovalRequest {
    private Long purchaseRequestId;
    private String decision;
    private String remarks;
}
