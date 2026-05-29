package com.bits.fsad.purchase_request_system.repository;

import com.bits.fsad.purchase_request_system.entity.PurchasePlan;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PurchasePlanRepository extends JpaRepository<PurchasePlan, Long> {
    List<PurchasePlan> findByCreatedById(Long userId);
    List<PurchasePlan> findByStatus(RequestStatus status);
    List<PurchasePlan> findByBomItemOrderId(Long orderId);
}
