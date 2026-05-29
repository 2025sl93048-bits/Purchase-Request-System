package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.dto.ApprovalRequest;
import com.bits.fsad.purchase_request_system.entity.PurchaseRequest;
import com.bits.fsad.purchase_request_system.service.PurchaseRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/approval")
@RequiredArgsConstructor
public class ApprovalController {

    private final PurchaseRequestService purchaseRequestService;

    @PutMapping
    public ResponseEntity<PurchaseRequest> processApproval(@RequestBody ApprovalRequest req, Authentication auth) {
        return ResponseEntity.ok(purchaseRequestService.processApproval(req, auth.getName()));
    }
}
