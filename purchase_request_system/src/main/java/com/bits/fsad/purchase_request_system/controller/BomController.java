package com.bits.fsad.purchase_request_system.controller;

import com.bits.fsad.purchase_request_system.dto.BomItemRequest;
import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.service.BomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bom")
@RequiredArgsConstructor
public class BomController {

    private final BomService bomService;

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(bomService.getAllOrders());
    }

    @PostMapping
    public ResponseEntity<BomItem> addBomItem(@RequestBody BomItemRequest req, Authentication auth) {
        return ResponseEntity.ok(bomService.addBomItem(req, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<BomItem>> getAllBomItems() {
        return ResponseEntity.ok(bomService.getAllBomItems());
    }

    @PutMapping("/{id}")
    public ResponseEntity<BomItem> updateBomItem(@PathVariable Long id, @RequestBody BomItemRequest req, Authentication auth) {
        return ResponseEntity.ok(bomService.updateBomItem(id, req, auth.getName()));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<BomItem>> getBomByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(bomService.getBomItemsByOrder(orderId));
    }
}
