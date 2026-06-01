package com.bits.fsad.purchase_request_system.dto;

import com.bits.fsad.purchase_request_system.enums.DepartmentType;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private String fullName;
    private DepartmentType department;
}
