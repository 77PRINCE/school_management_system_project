package edu.group10academy.schoolbackend.service;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class GradeCalculatorTest {
    @Test
    void calculatesFortySixtyWeightedTotalAndGrade() {
        GradeCalculator.Grade grade = GradeCalculator.calculate(new BigDecimal("80"), new BigDecimal("70"));
        assertEquals(new BigDecimal("74.0"), grade.total());
        assertEquals("C", grade.letter());
        assertEquals(new BigDecimal("2.0"), grade.points());
    }

    @Test
    void appliesEachCurrentUiBandAtItsLowerBoundary() {
        assertEquals("D", GradeCalculator.gradeFor(new BigDecimal("69.9")).letter());
        assertEquals("C-", GradeCalculator.gradeFor(new BigDecimal("70")).letter());
        assertEquals("C", GradeCalculator.gradeFor(new BigDecimal("73")).letter());
        assertEquals("C+", GradeCalculator.gradeFor(new BigDecimal("77")).letter());
        assertEquals("B-", GradeCalculator.gradeFor(new BigDecimal("80")).letter());
        assertEquals("B", GradeCalculator.gradeFor(new BigDecimal("83")).letter());
        assertEquals("B+", GradeCalculator.gradeFor(new BigDecimal("87")).letter());
        assertEquals("A-", GradeCalculator.gradeFor(new BigDecimal("90")).letter());
        assertEquals("A", GradeCalculator.gradeFor(new BigDecimal("93")).letter());
    }

    @Test
    void rejectsInvalidMarkBeforeCalculating() {
        assertThrows(IllegalArgumentException.class,
                () -> GradeCalculator.calculate(new BigDecimal("100.01"), BigDecimal.ZERO));
    }
}
