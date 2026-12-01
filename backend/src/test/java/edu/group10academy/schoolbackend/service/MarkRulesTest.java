package edu.group10academy.schoolbackend.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class MarkRulesTest {
    @Test void rejectsBelowMinimum() { assertThrows(IllegalArgumentException.class, () -> MarkRules.validateMark(new BigDecimal("-1"))); }
    @Test void acceptsMinimum() { assertDoesNotThrow(() -> MarkRules.validateMark(BigDecimal.ZERO)); }
    @Test void acceptsJustAboveMinimum() { assertDoesNotThrow(() -> MarkRules.validateMark(BigDecimal.ONE)); }
    @Test void acceptsAnOrdinaryValue() { assertDoesNotThrow(() -> MarkRules.validateMark(new BigDecimal("50"))); }
    @Test void acceptsJustBelowMaximum() { assertDoesNotThrow(() -> MarkRules.validateMark(new BigDecimal("99"))); }
    @Test void acceptsMaximum() { assertDoesNotThrow(() -> MarkRules.validateMark(new BigDecimal("100"))); }
    @Test void rejectsAboveMaximum() { assertThrows(IllegalArgumentException.class, () -> MarkRules.validateMark(new BigDecimal("101"))); }
    @Test void rejectsMissingMark() { assertThrows(IllegalArgumentException.class, () -> MarkRules.validateMark(null)); }
}
