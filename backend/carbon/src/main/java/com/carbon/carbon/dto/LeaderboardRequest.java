package com.carbon.carbon.dto;

import lombok.Data;
import java.math.BigDecimal;

public class LeaderboardRequest {
    @Data
    public static class Initialize {
        private String teamName;
    }

    @Data
    public static class UpdateScore {
        private BigDecimal scoreIncrease;
    }

    @Data
    public static class ChangeTeam {
        private String teamName;
    }
}
