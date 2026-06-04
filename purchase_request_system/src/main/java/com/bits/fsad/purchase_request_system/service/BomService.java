package com.bits.fsad.purchase_request_system.service;

import com.bits.fsad.purchase_request_system.dto.BomItemRequest;
import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BomService {

    private final BomItemRepository bomItemRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public BomItem addBomItem(BomItemRequest req, String email) {
        Order order = orderRepository.findById(req.getOrderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        BomItem item = new BomItem();
        item.setOrder(order);
        item.setCreatedBy(user);
        item.setMaterialCode(req.getMaterialCode());
        item.setMaterialName(req.getMaterialName());
        item.setRequiredQty(req.getRequiredQty());
        item.setUnit(req.getUnit());
        item.setDeadline(req.getDeadline());
        return bomItemRepository.save(item);
    }

    public List<BomItem> getAllBomItems() {
        return bomItemRepository.findAll();
    }

    public List<BomItem> getBomItemsByOrder(Long orderId) {
        return bomItemRepository.findByOrderId(orderId);
    }

    public BomItem updateBomItem(Long id, BomItemRequest req, String email) {
        BomItem item = bomItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BOM item not found"));
        item.setMaterialCode(req.getMaterialCode());
        item.setMaterialName(req.getMaterialName());
        item.setRequiredQty(req.getRequiredQty());
        item.setUnit(req.getUnit());
        item.setDeadline(req.getDeadline());
        return bomItemRepository.save(item);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
}
