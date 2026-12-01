package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.ResultStatus;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.model.SchoolRecords.Course;
import edu.group10academy.schoolbackend.model.SchoolRecords.Mark;
import edu.group10academy.schoolbackend.web.ApiDtos.MarkRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.MarkResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.ResultsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ResultService {
    private final SchoolRepository repository;
    private final CourseService courses;

    public ResultService(SchoolRepository repository, CourseService courses) {
        this.repository = repository;
        this.courses = courses;
    }

    public List<MarkResponse> courseMarks(String courseId, String lecturerId) {
        courses.requireAssignedCourse(courseId, lecturerId);
        return repository.findMarksForCourse(courseId).stream().map(ResultService::view).toList();
    }

    @Transactional
    public MarkResponse saveMark(String courseId, String studentId, String lecturerId, MarkRequest request) {
        Course course = courses.requireAssignedCourse(courseId, lecturerId);
        if (course.resultStatus() != ResultStatus.DRAFT) {
            throw ApiException.conflict("Marks are locked after result submission.");
        }
        if (!repository.isEnrolled(studentId, courseId)) {
            throw ApiException.badRequest("Marks can only be entered for a student enrolled in this course.");
        }
        GradeCalculator.Grade grade;
        try {
            grade = GradeCalculator.calculate(request.caScore(), request.examScore());
        } catch (IllegalArgumentException exception) {
            throw ApiException.badRequest(exception.getMessage());
        }

        Mark existing = repository.findMark(courseId, studentId).orElse(null);
        String id = existing == null ? "mark-" + UUID.randomUUID().toString().substring(0, 12) : existing.id();
        var student = repository.findAccountById(studentId)
                .orElseThrow(() -> ApiException.notFound("Student account not found."));
        Mark mark = new Mark(id, course.id(), course.code(), course.title(), student.id(), student.fullName(),
                student.institutionalId(), request.caScore(), request.examScore(), grade.total(), grade.letter(),
                grade.points(), course.credits(), course.term(), OffsetDateTime.now());
        if (existing == null) repository.insertMark(mark);
        else repository.updateMark(mark);
        return view(repository.findMark(courseId, studentId).orElseThrow());
    }

    @Transactional
    public String submitCourse(String courseId, String lecturerId) {
        Course course = courses.requireAssignedCourse(courseId, lecturerId);
        if (course.resultStatus() != ResultStatus.DRAFT) {
            throw ApiException.conflict("Results can only be submitted from Draft status.");
        }
        int enrolled = repository.countCourseEnrollments(courseId);
        if (enrolled == 0) throw ApiException.badRequest("A course with no enrolled students has no results to submit.");
        int missing = repository.countMissingMarks(courseId);
        if (missing > 0) throw ApiException.conflict("Complete marks for every enrolled student before submitting results.");
        repository.updateResultStatus(courseId, ResultStatus.SUBMITTED);
        return "Course results submitted for administrator approval.";
    }

    @Transactional
    public String approveCourse(String courseId) {
        Course course = courses.requireCourse(courseId);
        if (course.resultStatus() != ResultStatus.SUBMITTED) {
            throw ApiException.conflict("Only submitted results can be approved.");
        }
        repository.updateResultStatus(courseId, ResultStatus.APPROVED);
        return "Course results approved and locked.";
    }

    public ResultsResponse studentResults(String studentId) {
        AcademicSettings settings = repository.findSettings();
        if (!ResultVisibilityPolicy.isVisible(ResultStatus.APPROVED, settings.resultsPublished())) {
            return new ResultsResponse(List.of(), BigDecimal.ZERO.setScale(2), false);
        }
        List<MarkResponse> results = repository.findPublishedMarksForStudent(studentId).stream()
                .map(ResultService::view).toList();
        if (results.isEmpty()) return new ResultsResponse(results, BigDecimal.ZERO.setScale(2), false);
        BigDecimal weighted = results.stream().map(mark -> mark.gradePoints()
                        .multiply(BigDecimal.valueOf(mark.credits())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int totalCredits = results.stream().mapToInt(MarkResponse::credits).sum();
        BigDecimal gpa = weighted.divide(BigDecimal.valueOf(totalCredits), 2, RoundingMode.HALF_UP);
        return new ResultsResponse(results, gpa, true);
    }

    private static MarkResponse view(Mark mark) {
        return new MarkResponse(mark.courseId(), mark.courseCode(), mark.courseTitle(), mark.studentId(),
                mark.studentName(), mark.caScore(), mark.examScore(), mark.totalScore(), mark.letterGrade(),
                mark.gradePoints(), mark.credits(), mark.term());
    }
}
