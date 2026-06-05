package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BomItemRepository bomItemRepository;
    private final StockItemRepository stockItemRepository;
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

    /**
     * Req 10: cross-reference pipeline — Material Requested (Production)
     * vs Material Planned to Purchase (Warehouse/Purchase Dept)
     * vs Plans approved by Finance.
     * One row per BOM item showing the full journey.
     */
    public Map<String, Object> getPipelineReport() {
        List<BomItem> bomItems = bomItemRepository.findAll();
        List<StockItem> stockItems = stockItemRepository.findAll();
        List<PurchasePlan> plans = purchasePlanRepository.findAll();
        List<PurchaseRequest> requests = purchaseRequestRepository.findAll();

        Map<Long, StockItem> stockByBomId = stockItems.stream()
                .collect(Collectors.toMap(s -> s.getBomItem().getId(), s -> s, (a, b) -> a));

        Map<Long, List<PurchasePlan>> plansByBomId = plans.stream()
                .collect(Collectors.groupingBy(p -> p.getBomItem().getId()));

        Map<Long, List<PurchaseRequest>> requestsByPlanId = requests.stream()
                .collect(Collectors.groupingBy(r -> r.getPurchasePlan().getId()));

        List<Map<String, Object>> rows = bomItems.stream().map(bom -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("orderNumber", bom.getOrder().getOrderNumber());
            row.put("customerName", bom.getOrder().getCustomerName());
            row.put("materialCode", bom.getMaterialCode());
            row.put("materialName", bom.getMaterialName());
            row.put("requiredQty", bom.getRequiredQty());
            row.put("unit", bom.getUnit());
            row.put("deadline", bom.getDeadline());
            row.put("requestedBy", bom.getCreatedBy().getFullName());

            StockItem stock = stockByBomId.get(bom.getId());
            if (stock != null) {
                row.put("availableStock", stock.getAvailableStock());
                row.put("shortfall", stock.getShortfall());
                row.put("stockStatus", stock.getShortfall() == 0 ? "FULLY_STOCKED" : "SHORTFALL");
            } else {
                row.put("availableStock", null);
                row.put("shortfall", null);
                row.put("stockStatus", "NOT_ENTERED");
            }

            List<PurchasePlan> bomPlans = plansByBomId.getOrDefault(bom.getId(), List.of());
            double totalPlanned = bomPlans.stream().mapToDouble(PurchasePlan::getPlannedQty).sum();
            row.put("plannedQty", bomPlans.isEmpty() ? null : totalPlanned);
            row.put("planCount", bomPlans.size());

            String planStatus;
            if (bomPlans.isEmpty()) planStatus = "NOT_PLANNED";
            else if (bomPlans.stream().anyMatch(p -> p.getStatus() == RequestStatus.APPROVED)) planStatus = "APPROVED";
            else planStatus = "PENDING";
            row.put("planStatus", planStatus);

            List<PurchaseRequest> bomRequests = bomPlans.stream()
                    .flatMap(p -> requestsByPlanId.getOrDefault(p.getId(), List.of()).stream())
                    .collect(Collectors.toList());
            row.put("prCount", bomRequests.size());

            String prStatus;
            if (bomRequests.isEmpty()) prStatus = "NOT_RAISED";
            else if (bomRequests.stream().anyMatch(r -> r.getStatus() == RequestStatus.APPROVED)) prStatus = "APPROVED";
            else if (bomRequests.stream().anyMatch(r -> r.getStatus() == RequestStatus.REJECTED)) prStatus = "REJECTED";
            else prStatus = "PENDING";
            row.put("prStatus", prStatus);

            row.put("financeRemarks", bomRequests.stream()
                    .filter(r -> r.getFinanceRemarks() != null && !r.getFinanceRemarks().isBlank())
                    .map(PurchaseRequest::getFinanceRemarks)
                    .findFirst().orElse(null));

            return row;
        }).collect(Collectors.toList());

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("totalMaterials", (long) bomItems.size());
        report.put("withShortfall", stockItems.stream().filter(s -> s.getShortfall() > 0).count());
        report.put("totalPlanned", (long) plans.size());
        report.put("totalApproved", requests.stream().filter(r -> r.getStatus() == RequestStatus.APPROVED).count());
        report.put("pipeline", rows);
        return report;
    }
}
