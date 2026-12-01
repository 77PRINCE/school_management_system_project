package edu.group10academy.schoolbackend.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public final class SchoolRecords {
    private SchoolRecords() {}

    public record UserAccount(
            String id,
            String email,
            String passwordHash,
            Role role,
            String fullName,
            String institutionalId,
            String department,
            String titleOrProgram,
            Integer yearLevel,
            AccountStatus status,
            String phone,
            String address,
            String emergencyContact,
            String officeLocation,
            String specialization) {}

    public record Course(
            String id,
            String code,
            String title,
            String description,
            String department,
            int credits,
            String lecturerId,
            String lecturerName,
            String schedule,
            String room,
            int capacity,
            int enrolled,
            String term,
            Integer minYear,
            ResultStatus resultStatus) {}

    public record StudentSummary(
            String id,
            String institutionalId,
            String fullName,
            String email,
            String department,
            String titleOrProgram,
            Integer yearLevel) {}

    public record Attendance(
            String id,
            String courseId,
            String courseCode,
            String studentId,
            String studentName,
            String institutionalId,
            String lecturerId,
            LocalDate date,
            AttendanceStatus status,
            OffsetDateTime updatedAt) {}

    public record Mark(
            String id,
            String courseId,
            String courseCode,
            String courseTitle,
            String studentId,
            String studentName,
            String institutionalId,
            BigDecimal caScore,
            BigDecimal examScore,
            BigDecimal totalScore,
            String letterGrade,
            BigDecimal gradePoints,
            int credits,
            String term,
            OffsetDateTime updatedAt) {}

    public record Exam(
            String id,
            String courseId,
            String courseCode,
            String courseTitle,
            LocalDate date,
            String time,
            String venue) {}

    public record AcademicSettings(
            boolean registrationOpen,
            boolean examTimetablePublished,
            boolean resultsPublished) {}
}
