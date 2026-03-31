package com.carbon.carbon.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
public class BadgeAwardRequest {
    @NotNull(message = "User ID is required")
    private Long userId;
    
    @NotBlank(message = "Badge name is required")
    private String badgeName;
    
    private String description;
}
