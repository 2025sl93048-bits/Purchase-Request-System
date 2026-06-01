package com.bits.fsad.purchase_request_system.dto;

import com.bits.fsad.purchase_request_system.enums.DepartmentType;
import lombok.Data;

@Data
public class RegisterRequest {
    private String fullName;
    private String email;
    private String password;
    private DepartmentType department;
}
