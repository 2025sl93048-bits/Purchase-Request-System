package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.dto.PurchasePlanRequest;
import com.bits.fsad.purchase_request_system.entity.PurchasePlan;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.service.PurchasePlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchase-plan")
@RequiredArgsConstructor
public class PurchasePlanController {

    private final PurchasePlanService purchasePlanService;

    @PostMapping
    public ResponseEntity<PurchasePlan> createPlan(@RequestBody PurchasePlanRequest req, Authentication auth) {
        return ResponseEntity.ok(purchasePlanService.createPlan(req, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<PurchasePlan>> getAllPlans() {
        return ResponseEntity.ok(purchasePlanService.getAllPlans());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<PurchasePlan>> getPlansByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(purchasePlanService.getPlansByOrder(orderId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<PurchasePlan> updateStatus(@PathVariable Long id, @RequestParam RequestStatus status) {
        return ResponseEntity.ok(purchasePlanService.updateStatus(id, status));
    }
}
