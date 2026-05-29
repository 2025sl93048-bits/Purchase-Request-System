package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.dto.PurchasePlanRequest;
import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PurchasePlanService {

    private final PurchasePlanRepository purchasePlanRepository;
    private final BomItemRepository bomItemRepository;
    private final UserRepository userRepository;

    public PurchasePlan createPlan(PurchasePlanRequest req, String username) {
        BomItem bomItem = bomItemRepository.findById(req.getBomItemId())
                .orElseThrow(() -> new RuntimeException("BOM item not found"));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PurchasePlan plan = new PurchasePlan();
        plan.setBomItem(bomItem);
        plan.setCreatedBy(user);
        plan.setPlannedQty(req.getPlannedQty());
        plan.setSupplier(req.getSupplier());
        plan.setRemarks(req.getRemarks());
        plan.setCreatedAt(LocalDateTime.now());
        return purchasePlanRepository.save(plan);
    }

    public List<PurchasePlan> getAllPlans() {
        return purchasePlanRepository.findAll();
    }

    public List<PurchasePlan> getPlansByOrder(Long orderId) {
        return purchasePlanRepository.findByBomItemOrderId(orderId);
    }

    public PurchasePlan updateStatus(Long id, RequestStatus status) {
        PurchasePlan plan = purchasePlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Plan not found"));
        plan.setStatus(status);
        return purchasePlanRepository.save(plan);
    }
}
