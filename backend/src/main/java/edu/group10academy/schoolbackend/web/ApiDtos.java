package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.model.AttendanceStatus;
import edu.group10academy.schoolbackend.model.Role;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password,
            Role expectedRole) {}

    public record AccountResponse(
            String id,
            Role role,
            String fullName,
            String email,
            String institutionalId,
            String department,
            String titleOrProgram,
            Integer yearLevel,
            String status,
            String phone,
            String address,
            String emergencyContact,
            String officeLocation,
            String specialization) {}

    public record LoginResponse(AccountResponse user, String message) {}

    public record ProfileUpdateRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Size(max = 40) String phone,
            @NotBlank @Size(max = 240) String address,
            @Size(max = 80) String emergencyContact) {}

    public record AccountCreateRequest(
            @NotNull Role role,
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 120) String department,
            @NotBlank @Size(max = 160) String titleOrProgram,
            @Min(1) Integer yearLevel,
            @Size(max = 40) String phone) {}

    public record AccountUpdateRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Size(max = 120) String department,
            @NotBlank @Size(max = 160) String titleOrProgram,
            @Min(1) Integer yearLevel,
            @Size(max = 40) String phone) {}

    public record StatusRequest(@NotBlank String status) {}

    public record CourseRequest(
            @NotBlank @Size(max = 32) String code,
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 120) String department,
            @NotBlank @Size(max = 80) String term,
            @NotBlank @Size(max = 160) String schedule,
            @NotBlank @Size(max = 120) String room,
            @NotBlank @Size(max = 1000) String description,
            @NotNull @Min(1) Integer credits,
            @NotNull @Min(1) Integer capacity,
            @Min(1) Integer minYear) {}

    public record LecturerAssignmentRequest(@NotBlank String lecturerId) {}

    public record EnrollmentRequest(@NotBlank String courseId) {}

    public record AttendanceEntryRequest(
            @NotBlank String studentId,
            @NotNull AttendanceStatus status) {}

    public record AttendanceSubmissionRequest(
            @NotNull LocalDate date,
            @NotBlank String mode,
            @NotEmpty List<@Valid AttendanceEntryRequest> entries) {}

    public record MarkRequest(
            @NotNull @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal caScore,
            @NotNull @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal examScore) {}

    public record SettingsRequest(
            @NotNull Boolean registrationOpen,
            @NotNull Boolean examTimetablePublished,
            @NotNull Boolean resultsPublished) {}

    public record ExamRequest(
            @NotNull LocalDate date,
            @NotBlank @Size(max = 80) String time,
            @NotBlank @Size(max = 120) String venue) {}

    public record MessageResponse(String message) {}

    public record DashboardResponse(long activeStudents, long activeLecturers, long courses) {}

    public record CourseResponse(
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
            String resultStatus) {}

    public record AttendanceResponse(
            String courseId,
            String courseCode,
            String studentId,
            String studentName,
            String institutionalId,
            LocalDate date,
            AttendanceStatus status,
            OffsetDateTime updatedAt) {}

    public record AttendanceSummaryResponse(
            List<AttendanceResponse> records,
            long attendedSessions,
            long totalSessions,
            BigDecimal percentage) {}

    public record MarkResponse(
            String courseId,
            String courseCode,
            String courseTitle,
            String studentId,
            String studentName,
            BigDecimal caScore,
            BigDecimal examScore,
            BigDecimal totalScore,
            String letterGrade,
            BigDecimal gradePoints,
            int credits,
            String term) {}

    public record ResultsResponse(List<MarkResponse> results, BigDecimal gpa, boolean available) {}

    public record ExamResponse(
            String courseId,
            String courseCode,
            String courseTitle,
            LocalDate date,
            String time,
            String venue) {}

    public record ExamsResponse(boolean available, List<ExamResponse> exams) {}

    public record SettingsResponse(
            boolean registrationOpen,
            boolean examTimetablePublished,
            boolean resultsPublished) {}
}
