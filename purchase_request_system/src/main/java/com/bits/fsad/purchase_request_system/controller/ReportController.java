package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/material-requests")
    public ResponseEntity<Map<String, Object>> materialRequestReport() {
        return ResponseEntity.ok(reportService.getMaterialRequestReport());
    }

    @GetMapping("/purchase-plans")
    public ResponseEntity<Map<String, Object>> purchasePlanReport() {
        return ResponseEntity.ok(reportService.getPurchasePlanReport());
    }

    @GetMapping("/finance-approvals")
    public ResponseEntity<Map<String, Object>> financeApprovalReport() {
        return ResponseEntity.ok(reportService.getFinanceApprovalReport());
    }

    @GetMapping("/pipeline")
    public ResponseEntity<Map<String, Object>> pipelineReport() {
        return ResponseEntity.ok(reportService.getPipelineReport());
    }
}
