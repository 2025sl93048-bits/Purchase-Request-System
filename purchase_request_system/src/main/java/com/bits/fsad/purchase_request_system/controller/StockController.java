package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.dto.StockMatchRequest;
import com.bits.fsad.purchase_request_system.entity.StockItem;
import com.bits.fsad.purchase_request_system.service.StockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
public class StockController {

    private final StockService stockService;

    @PostMapping
    public ResponseEntity<StockItem> updateStock(@RequestBody StockMatchRequest req, Authentication auth) {
        return ResponseEntity.ok(stockService.updateStock(req, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<StockItem>> getAllStockItems() {
        return ResponseEntity.ok(stockService.getAllStockItems());
    }
}
