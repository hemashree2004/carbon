package com.carbon.carbon.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
public class GoalRequest {
    private Long userId;
    
    @NotBlank(message = "Goal title is required")
    private String goalTitle;
    
    @NotNull(message = "Target emission is required")
    private BigDecimal targetEmission;
    
    private LocalDateTime startDate;
    private LocalDateTime endDate;
}
