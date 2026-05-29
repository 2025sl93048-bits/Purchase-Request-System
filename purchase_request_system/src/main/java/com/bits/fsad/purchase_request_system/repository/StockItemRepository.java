package com.bits.fsad.purchase_request_system.repository;

import com.bits.fsad.purchase_request_system.entity.StockItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StockItemRepository extends JpaRepository<StockItem, Long> {
    Optional<StockItem> findByBomItemId(Long bomItemId);
    List<StockItem> findByUpdatedById(Long userId);
}
