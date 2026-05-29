package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.entity.PurchaseRequest;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.service.PurchaseRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-request")
@RequiredArgsConstructor
public class PurchaseRequestController {

    private final PurchaseRequestService purchaseRequestService;

    @PostMapping("/raise/{planId}")
    public ResponseEntity<PurchaseRequest> raiseRequest(@PathVariable Long planId, Authentication auth) {
        return ResponseEntity.ok(purchaseRequestService.raiseRequest(planId, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<PurchaseRequest>> getAllRequests() {
        return ResponseEntity.ok(purchaseRequestService.getAllRequests());
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<PurchaseRequest>> getByStatus(@PathVariable RequestStatus status) {
        return ResponseEntity.ok(purchaseRequestService.getRequestsByStatus(status));
    }
}
