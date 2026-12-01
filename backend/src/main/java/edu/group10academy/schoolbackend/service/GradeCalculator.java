package edu.group10academy.schoolbackend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class GradeCalculator {
    private static final BigDecimal COURSEWORK_WEIGHT = new BigDecimal("0.40");
    private static final BigDecimal EXAM_WEIGHT = new BigDecimal("0.60");

    private GradeCalculator() {}

    public static Grade calculate(BigDecimal coursework, BigDecimal examination) {
        MarkRules.validateMark(coursework);
        MarkRules.validateMark(examination);
        BigDecimal total = coursework.multiply(COURSEWORK_WEIGHT)
                .add(examination.multiply(EXAM_WEIGHT))
                .setScale(1, RoundingMode.HALF_UP);
        GradeBand band = gradeFor(total);
        return new Grade(total, band.letter(), band.points());
    }

    public static GradeBand gradeFor(BigDecimal score) {
        if (score.compareTo(new BigDecimal("93")) >= 0) return new GradeBand("A", new BigDecimal("4.0"));
        if (score.compareTo(new BigDecimal("90")) >= 0) return new GradeBand("A-", new BigDecimal("3.7"));
        if (score.compareTo(new BigDecimal("87")) >= 0) return new GradeBand("B+", new BigDecimal("3.3"));
        if (score.compareTo(new BigDecimal("83")) >= 0) return new GradeBand("B", new BigDecimal("3.0"));
        if (score.compareTo(new BigDecimal("80")) >= 0) return new GradeBand("B-", new BigDecimal("2.7"));
        if (score.compareTo(new BigDecimal("77")) >= 0) return new GradeBand("C+", new BigDecimal("2.3"));
        if (score.compareTo(new BigDecimal("73")) >= 0) return new GradeBand("C", new BigDecimal("2.0"));
        if (score.compareTo(new BigDecimal("70")) >= 0) return new GradeBand("C-", new BigDecimal("1.7"));
        return new GradeBand("D", new BigDecimal("1.0"));
    }

    public record Grade(BigDecimal total, String letter, BigDecimal points) {}
    public record GradeBand(String letter, BigDecimal points) {}
}
