package com.bits.fsad.purchase_request_system.repository;

import com.bits.fsad.purchase_request_system.entity.PurchaseRequest;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PurchaseRequestRepository extends JpaRepository<PurchaseRequest, Long> {
    List<PurchaseRequest> findByRaisedById(Long userId);
    List<PurchaseRequest> findByStatus(RequestStatus status);
    List<PurchaseRequest> findByPurchasePlanBomItemOrderId(Long orderId);
}
