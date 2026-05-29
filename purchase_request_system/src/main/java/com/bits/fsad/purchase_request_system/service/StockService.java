package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.dto.StockMatchRequest;
import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StockService {

    private final StockItemRepository stockItemRepository;
    private final BomItemRepository bomItemRepository;
    private final UserRepository userRepository;

    public StockItem updateStock(StockMatchRequest req, String username) {
        BomItem bomItem = bomItemRepository.findById(req.getBomItemId())
                .orElseThrow(() -> new RuntimeException("BOM item not found"));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        StockItem stock = stockItemRepository.findByBomItemId(req.getBomItemId())
                .orElse(new StockItem());

        stock.setBomItem(bomItem);
        stock.setUpdatedBy(user);
        stock.setAvailableStock(req.getAvailableStock());
        stock.setShortfall(Math.max(0, bomItem.getRequiredQty() - req.getAvailableStock()));
        stock.setRemarks(req.getRemarks());
        stock.setUpdatedAt(LocalDateTime.now());
        return stockItemRepository.save(stock);
    }

    public List<StockItem> getAllStockItems() {
        return stockItemRepository.findAll();
    }
}
