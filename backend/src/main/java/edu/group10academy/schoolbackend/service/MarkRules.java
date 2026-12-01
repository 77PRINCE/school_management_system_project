package edu.group10academy.schoolbackend.service;

import java.math.BigDecimal;

public final class MarkRules {
    private static final BigDecimal MINIMUM = BigDecimal.ZERO;
    private static final BigDecimal MAXIMUM = new BigDecimal("100");

    private MarkRules() {}

    public static void validateMark(BigDecimal mark) {
        if (mark == null) {
            throw new IllegalArgumentException("A mark is required.");
        }
        if (mark.compareTo(MINIMUM) < 0 || mark.compareTo(MAXIMUM) > 0) {
            throw new IllegalArgumentException("A mark must be between 0 and 100.");
        }
    }
}
