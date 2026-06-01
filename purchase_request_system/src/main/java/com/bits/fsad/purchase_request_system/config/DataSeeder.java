package com.bits.fsad.purchase_request_system.config;

import com.bits.fsad.purchase_request_system.entity.*;
import com.bits.fsad.purchase_request_system.enums.DepartmentType;
import com.bits.fsad.purchase_request_system.enums.RequestStatus;
import com.bits.fsad.purchase_request_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Seeds the database on first start with:
 *   • 5 sample customer Orders (untouched from original).
 *   • 9 demo Users — three names (Nishanth, Jeevith, Abhinav) rotated across
 *     three domains (test.com, bits.com, company.com) to cover all four
 *     departments. Default password for every seeded user: "pass123".
 *   • Sample workflow rows — BOM items, stock matches, purchase plans and
 *     purchase requests in various statuses — so the React dashboards have
 *     content immediately.
 *
 * Each seeding step guards on count() == 0, so re-running the app does not
 * duplicate rows.
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final BomItemRepository bomItemRepository;
    private final StockItemRepository stockItemRepository;
    private final PurchasePlanRepository purchasePlanRepository;
    private final PurchaseRequestRepository purchaseRequestRepository;
    private final PasswordEncoder passwordEncoder;

    private static final String DEFAULT_PASSWORD = "pass123";

    @Override
    public void run(String... args) {
        seedOrders();
        seedUsers();
        seedWorkflow();
    }

    // -------------------------------------------------------------------------
    // Orders (assumed pre-existing data; in real life filled by Marketing dept)
    // -------------------------------------------------------------------------
    private void seedOrders() {
        if (orderRepository.count() > 0) return;

        orderRepository.saveAll(List.of(
            order("ORD-001", "ABC Industries",      "Industrial Pumps", 50,  LocalDate.of(2026, 6, 1),  LocalDate.of(2026, 7, 15)),
            order("ORD-002", "XYZ Corp",            "Control Panels",   20,  LocalDate.of(2026, 6, 5),  LocalDate.of(2026, 7, 30)),
            order("ORD-003", "Delta Manufacturing", "Heat Exchangers",  10,  LocalDate.of(2026, 6, 10), LocalDate.of(2026, 8, 1)),
            order("ORD-004", "Sigma Enterprises",   "Compressor Units", 30,  LocalDate.of(2026, 6, 15), LocalDate.of(2026, 8, 20)),
            order("ORD-005", "Omega Ltd",           "Piping Systems",   100, LocalDate.of(2026, 6, 20), LocalDate.of(2026, 9, 1))
        ));
    }

    // -------------------------------------------------------------------------
    // Users — 9 demo accounts spanning 4 departments. Login credentials are
    // documented in README.md so reviewers can pick up the demo immediately.
    // -------------------------------------------------------------------------
    private void seedUsers() {
        if (userRepository.count() > 0) return;

        userRepository.saveAll(List.of(
            user("Nishanth Rao",   "nishanth@test.com",     DepartmentType.PRODUCTION),
            user("Jeevith Kumar",  "jeevith@test.com",      DepartmentType.PRODUCTION),
            user("Abhinav Sharma", "abhinav@test.com",      DepartmentType.WAREHOUSE),
            user("Nishanth Rao",   "nishanth@bits.com",     DepartmentType.WAREHOUSE),
            user("Jeevith Kumar",  "jeevith@bits.com",      DepartmentType.PURCHASE),
            user("Abhinav Sharma", "abhinav@bits.com",      DepartmentType.PURCHASE),
            user("Nishanth Rao",   "nishanth@company.com",  DepartmentType.FINANCE),
            user("Jeevith Kumar",  "jeevith@company.com",   DepartmentType.FINANCE),
            user("Abhinav Sharma", "abhinav@company.com",   DepartmentType.FINANCE)
        ));
    }

    // -------------------------------------------------------------------------
    // Workflow demo rows — exercises Production → Warehouse → Purchase → Finance
    // pipeline with rows in each terminal state (APPROVED, REJECTED, PENDING).
    // -------------------------------------------------------------------------
    private void seedWorkflow() {
        if (bomItemRepository.count() > 0) return;

        // Lookup helpers — guaranteed by seedOrders/seedUsers running first.
        Order ord1 = orderRepository.findAll().get(0);
        Order ord2 = orderRepository.findAll().get(1);
        Order ord3 = orderRepository.findAll().get(2);
        User production = userRepository.findByEmail("nishanth@test.com").orElseThrow();
        User warehouse  = userRepository.findByEmail("abhinav@test.com").orElseThrow();
        User purchase   = userRepository.findByEmail("jeevith@bits.com").orElseThrow();
        User finance    = userRepository.findByEmail("nishanth@company.com").orElseThrow();

        // Three BOM rows with progressively advanced workflow state.
        BomItem b1 = bomItemRepository.save(bom(ord1, production, "MAT-100", "Steel Pipe 10mm",      500.0, "kg", LocalDate.of(2026, 7, 1)));
        BomItem b2 = bomItemRepository.save(bom(ord2, production, "MAT-200", "Copper Wire 2.5mm²",  1200.0, "m",  LocalDate.of(2026, 7, 10)));
        BomItem b3 = bomItemRepository.save(bom(ord3, production, "MAT-300", "Stainless Steel Sheet", 80.0, "pcs", LocalDate.of(2026, 7, 20)));

        // Stock matched against each BOM (different shortfall scenarios).
        stockItemRepository.save(stock(b1, warehouse, 300.0, "Partial stock — shortfall identified"));
        stockItemRepository.save(stock(b2, warehouse, 1200.0, "Full stock available"));
        stockItemRepository.save(stock(b3, warehouse, 50.0, "Low stock — urgent procurement needed"));

        // Plans → Requests → Approvals.
        PurchasePlan p1 = purchasePlanRepository.save(plan(b1, warehouse, 200.0, "Acme Supplies",  "Cover shortfall for ORD-001"));
        PurchasePlan p2 = purchasePlanRepository.save(plan(b3, warehouse, 30.0,  "Steel & Co",     "Top-up urgent order"));
        PurchasePlan p3 = purchasePlanRepository.save(plan(b1, warehouse, 100.0, "Backup Vendor",  "Secondary supplier — pending"));

        // Approved request
        PurchaseRequest pr1 = newRequest(p1, purchase);
        pr1.setStatus(RequestStatus.APPROVED);
        pr1.setReviewedBy(finance);
        pr1.setFinanceRemarks("Approved — within Q2 budget");
        pr1.setReviewedAt(LocalDateTime.now().minusHours(20));
        purchaseRequestRepository.save(pr1);

        // Rejected request
        PurchaseRequest pr2 = newRequest(p2, purchase);
        pr2.setStatus(RequestStatus.REJECTED);
        pr2.setReviewedBy(finance);
        pr2.setFinanceRemarks("Rejected — exceeds quarterly cap");
        pr2.setReviewedAt(LocalDateTime.now().minusHours(8));
        purchaseRequestRepository.save(pr2);

        // Pending request awaiting Finance review
        purchaseRequestRepository.save(newRequest(p3, purchase));
    }

    // -------------------------------------------------------------------------
    // Builders
    // -------------------------------------------------------------------------
    private Order order(String number, String customer, String product, int qty,
                        LocalDate orderDate, LocalDate deliveryDate) {
        Order o = new Order();
        o.setOrderNumber(number);
        o.setCustomerName(customer);
        o.setProductDescription(product);
        o.setOrderQty(qty);
        o.setOrderDate(orderDate);
        o.setDeliveryDate(deliveryDate);
        o.setStatus("ACTIVE");
        return o;
    }

    private User user(String fullName, String email, DepartmentType dept) {
        User u = new User();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(DEFAULT_PASSWORD));
        u.setDepartment(dept);
        return u;
    }

    private BomItem bom(Order order, User createdBy, String code, String name,
                        Double qty, String unit, LocalDate deadline) {
        BomItem b = new BomItem();
        b.setOrder(order);
        b.setCreatedBy(createdBy);
        b.setMaterialCode(code);
        b.setMaterialName(name);
        b.setRequiredQty(qty);
        b.setUnit(unit);
        b.setDeadline(deadline);
        return b;
    }

    private StockItem stock(BomItem bomItem, User updatedBy, Double available, String remarks) {
        StockItem s = new StockItem();
        s.setBomItem(bomItem);
        s.setUpdatedBy(updatedBy);
        s.setAvailableStock(available);
        s.setShortfall(Math.max(0, bomItem.getRequiredQty() - available));
        s.setRemarks(remarks);
        s.setUpdatedAt(LocalDateTime.now());
        return s;
    }

    private PurchasePlan plan(BomItem bomItem, User createdBy, Double qty,
                              String supplier, String remarks) {
        PurchasePlan p = new PurchasePlan();
        p.setBomItem(bomItem);
        p.setCreatedBy(createdBy);
        p.setPlannedQty(qty);
        p.setSupplier(supplier);
        p.setRemarks(remarks);
        p.setCreatedAt(LocalDateTime.now());
        return p;
    }

    private PurchaseRequest newRequest(PurchasePlan plan, User raisedBy) {
        PurchaseRequest pr = new PurchaseRequest();
        pr.setPurchasePlan(plan);
        pr.setRaisedBy(raisedBy);
        pr.setRequestNumber("PR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        pr.setRaisedAt(LocalDateTime.now().minusDays(1));
        return pr;
    }
}
