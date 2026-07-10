package com.placeai.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Offer {
    private Long id;
    private Long applicationId;
    private String candidateName; // joined
    private String department;
    private BigDecimal packageAmount;
    private String status; // ACCEPTED, PENDING, DECLINED, RESCINDED
    private Integer aiYieldScore;
}
