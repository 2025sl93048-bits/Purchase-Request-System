package com.bits.fsad.purchase_request_system.repository;

import com.bits.fsad.purchase_request_system.entity.BomItem;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BomItemRepository extends JpaRepository<BomItem, Long> {
    List<BomItem> findByOrderId(Long orderId);
    List<BomItem> findByCreatedById(Long userId);
    List<BomItem> findByStatus(RequestStatus status);
}
