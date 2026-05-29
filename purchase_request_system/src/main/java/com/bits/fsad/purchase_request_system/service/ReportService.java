package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BomItemRepository bomItemRepository;
    private final PurchasePlanRepository purchasePlanRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;

    public Map<String, Object> getMaterialRequestReport() {
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalMaterialRequested", bomItemRepository.count());
        report.put("pendingRequests", bomItemRepository.findByStatus(RequestStatus.PENDING).size());
        report.put("bomItems", bomItemRepository.findAll());
        return report;
    }

    public Map<String, Object> getPurchasePlanReport() {
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalPlanned", purchasePlanRepository.count());
        report.put("pendingPlans", purchasePlanRepository.findByStatus(RequestStatus.PENDING).size());
        report.put("plans", purchasePlanRepository.findAll());
        return report;
    }

    public Map<String, Object> getFinanceApprovalReport() {
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalRequests", purchaseRequestRepository.count());
        report.put("approved", purchaseRequestRepository.findByStatus(RequestStatus.APPROVED).size());
        report.put("rejected", purchaseRequestRepository.findByStatus(RequestStatus.REJECTED).size());
        report.put("pending", purchaseRequestRepository.findByStatus(RequestStatus.PENDING).size());
        report.put("requests", purchaseRequestRepository.findAll());
        return report;
    }
}
