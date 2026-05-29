package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.dto.ApprovalRequest;
import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PurchaseRequestService {

    private final PurchaseRequestRepository purchaseRequestRepository;
    private final PurchasePlanRepository purchasePlanRepository;
    private final UserRepository userRepository;

    public PurchaseRequest raiseRequest(Long planId, String username) {
        PurchasePlan plan = purchasePlanRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Purchase plan not found"));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        PurchaseRequest pr = new PurchaseRequest();
        pr.setPurchasePlan(plan);
        pr.setRaisedBy(user);
        pr.setRequestNumber("PR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        pr.setRaisedAt(LocalDateTime.now());
        return purchaseRequestRepository.save(pr);
    }

    public PurchaseRequest processApproval(ApprovalRequest req, String username) {
        PurchaseRequest pr = purchaseRequestRepository.findById(req.getPurchaseRequestId())
                .orElseThrow(() -> new RuntimeException("Purchase request not found"));
        User reviewer = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        pr.setReviewedBy(reviewer);
        pr.setFinanceRemarks(req.getRemarks());
        pr.setReviewedAt(LocalDateTime.now());
        pr.setStatus("APPROVE".equalsIgnoreCase(req.getDecision())
                ? RequestStatus.APPROVED : RequestStatus.REJECTED);
        return purchaseRequestRepository.save(pr);
    }

    public List<PurchaseRequest> getAllRequests() {
        return purchaseRequestRepository.findAll();
    }

    public List<PurchaseRequest> getRequestsByStatus(RequestStatus status) {
        return purchaseRequestRepository.findByStatus(status);
    }
}
