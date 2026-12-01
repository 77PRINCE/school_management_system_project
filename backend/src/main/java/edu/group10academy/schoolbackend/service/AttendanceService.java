package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.SchoolRecords.Attendance;
import edu.group10academy.schoolbackend.model.SchoolRecords.StudentSummary;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceEntryRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceSubmissionRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceSummaryResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class AttendanceService {
    private final SchoolRepository repository;
    private final CourseService courses;

    public AttendanceService(SchoolRepository repository, CourseService courses) {
        this.repository = repository;
        this.courses = courses;
    }

    public List<StudentSummary> roster(String courseId, String lecturerId) {
        return courses.roster(courseId, lecturerId);
    }

    public List<AttendanceResponse> courseAttendance(String courseId, String lecturerId) {
        courses.requireAssignedCourse(courseId, lecturerId);
        return repository.findAttendanceForCourse(courseId).stream().map(AttendanceService::view).toList();
    }

    public AttendanceSummaryResponse studentAttendance(String studentId) {
        List<AttendanceResponse> records = repository.findAttendanceForStudent(studentId).stream()
                .map(AttendanceService::view).toList();
        long attended = records.stream().filter(record ->
                record.status().name().equals("PRESENT") || record.status().name().equals("LATE")).count();
        long total = records.size();
        BigDecimal percentage = total == 0 ? BigDecimal.ZERO.setScale(1)
                : BigDecimal.valueOf(attended * 100.0 / total).setScale(1, RoundingMode.HALF_UP);
        return new AttendanceSummaryResponse(records, attended, total, percentage);
    }

    @Transactional
    public List<AttendanceResponse> submit(String courseId, String lecturerId,
                                           AttendanceSubmissionRequest request) {
        courses.requireAssignedCourse(courseId, lecturerId);
        List<StudentSummary> roster = repository.findRoster(courseId);
        if (roster.isEmpty()) throw ApiException.badRequest("There are no enrolled students in this course.");

        Set<String> rosterIds = roster.stream().map(StudentSummary::id).collect(java.util.stream.Collectors.toSet());
        Set<String> submittedIds = new HashSet<>();
        for (AttendanceEntryRequest entry : request.entries()) {
            if (!submittedIds.add(entry.studentId())) {
                throw ApiException.badRequest("A student appears more than once in this attendance session.");
            }
            if (!rosterIds.contains(entry.studentId())) {
                throw ApiException.badRequest("Attendance can only be recorded for enrolled students.");
            }
        }
        if (!submittedIds.equals(rosterIds)) {
            throw ApiException.badRequest("Mark an attendance status for every enrolled student.");
        }

        List<Attendance> existing = repository.findAttendanceForSession(courseId, request.date());
        String mode = request.mode().trim().toUpperCase();
        if (!mode.equals("NEW") && !mode.equals("UPDATE")) {
            throw ApiException.badRequest("Attendance mode must be NEW or UPDATE.");
        }
        if (mode.equals("NEW") && !existing.isEmpty()) {
            throw ApiException.conflict("Attendance has already been recorded for this course and date.");
        }
        if (mode.equals("UPDATE") && existing.isEmpty()) {
            throw ApiException.notFound("No attendance session exists to update for this date.");
        }

        Set<String> existingStudentIds = existing.stream().map(Attendance::studentId)
                .collect(java.util.stream.Collectors.toSet());
        OffsetDateTime now = OffsetDateTime.now();
        for (AttendanceEntryRequest entry : request.entries()) {
            if (existingStudentIds.contains(entry.studentId())) {
                repository.updateAttendance(courseId, entry.studentId(), request.date(), lecturerId,
                        entry.status(), now);
            } else {
                repository.insertAttendance("att-" + UUID.randomUUID().toString().substring(0, 12),
                        courseId, entry.studentId(), lecturerId, request.date(), entry.status(), now);
            }
        }
        return repository.findAttendanceForSession(courseId, request.date()).stream()
                .map(AttendanceService::view).toList();
    }

    private static AttendanceResponse view(Attendance entry) {
        return new AttendanceResponse(entry.courseId(), entry.courseCode(), entry.studentId(),
                entry.studentName(), entry.institutionalId(), entry.date(), entry.status(), entry.updatedAt());
    }
}
