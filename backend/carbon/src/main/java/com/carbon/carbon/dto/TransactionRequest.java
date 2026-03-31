package com.carbon.carbon.dto;

import lombok.Data;
import java.math.BigDecimal;
import jakarta.validation.constraints.NotNull;

@Data
public class TransactionRequest {
    @NotNull(message = "User ID is required")
    private Long userId;
    
    @NotNull(message = "Marketplace Item ID is required")
    private Long marketplaceItemId;
    
    @NotNull(message = "Amount is required")
    private BigDecimal amount;
}
