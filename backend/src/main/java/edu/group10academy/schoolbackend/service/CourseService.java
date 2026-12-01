package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.AccountStatus;
import edu.group10academy.schoolbackend.model.Role;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.model.SchoolRecords.Course;
import edu.group10academy.schoolbackend.model.SchoolRecords.StudentSummary;
import edu.group10academy.schoolbackend.model.SchoolRecords.UserAccount;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CourseService {
    private final SchoolRepository repository;
    private final AccountService accounts;

    public CourseService(SchoolRepository repository, AccountService accounts) {
        this.repository = repository;
        this.accounts = accounts;
    }

    public List<CourseResponse> allCourses() {
        return repository.findCourses().stream().map(CourseService::view).toList();
    }

    public List<CourseResponse> studentCourses(String studentId) {
        return repository.findCoursesForStudent(studentId).stream().map(CourseService::view).toList();
    }

    public List<CourseResponse> availableCourses() {
        return repository.findAvailableCourses().stream().map(CourseService::view).toList();
    }

    public List<CourseResponse> lecturerCourses(String lecturerId) {
        return repository.findCoursesForLecturer(lecturerId).stream().map(CourseService::view).toList();
    }

    public Course requireCourse(String courseId) {
        return repository.findCourse(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
    }

    public Course requireAssignedCourse(String courseId, String lecturerId) {
        Course course = requireCourse(courseId);
        if (!lecturerId.equals(course.lecturerId())) {
            throw ApiException.forbidden("This course is not assigned to the signed-in lecturer.");
        }
        return course;
    }

    public List<StudentSummary> roster(String courseId, String lecturerId) {
        requireAssignedCourse(courseId, lecturerId);
        return repository.findRoster(courseId);
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        Course course = new Course("crs-" + UUID.randomUUID().toString().substring(0, 10),
                request.code().trim().toUpperCase(), request.title().trim(), request.description().trim(),
                request.department().trim(), request.credits(), null, null, request.schedule().trim(),
                request.room().trim(), request.capacity(), 0, request.term().trim(), request.minYear(),
                edu.group10academy.schoolbackend.model.ResultStatus.DRAFT);
        repository.insertCourse(course);
        return view(requireCourse(course.id()));
    }

    @Transactional
    public CourseResponse update(String id, CourseRequest request) {
        Course existing = requireCourse(id);
        if (request.capacity() < existing.enrolled()) {
            throw ApiException.badRequest("Course capacity cannot be lower than current enrollment.");
        }
        repository.updateCourse(id, request.code().trim().toUpperCase(), request.title().trim(), request.description().trim(),
                request.department().trim(), request.credits(), request.schedule().trim(),
                request.room().trim(), request.capacity(), request.term().trim(), request.minYear());
        return view(requireCourse(id));
    }

    @Transactional
    public CourseResponse assignLecturer(String courseId, String lecturerId) {
        Course course = requireCourse(courseId);
        UserAccount lecturer = accounts.requireAccount(lecturerId);
        if (lecturer.role() != Role.LECTURER || lecturer.status() != AccountStatus.ACTIVE) {
            throw ApiException.badRequest("Choose an active lecturer account.");
        }
        repository.assignLecturer(course.id(), lecturer.id());
        return view(requireCourse(course.id()));
    }

    @Transactional
    public CourseResponse registerStudent(String studentId, String courseId) {
        UserAccount student = accounts.requireAccount(studentId);
        if (student.role() != Role.STUDENT || student.status() != AccountStatus.ACTIVE) {
            throw ApiException.forbidden("An active student account is required to register for a course.");
        }
        Course lockedCourse = repository.lockCourse(courseId)
                .orElseThrow(() -> ApiException.notFound("Course not found."));
        AcademicSettings settings = repository.findSettings();
        boolean eligible = lockedCourse.minYear() == null ||
                (student.yearLevel() != null && student.yearLevel() >= lockedCourse.minYear());
        boolean enrolled = repository.isEnrolled(studentId, courseId);
        boolean seats = lockedCourse.enrolled() < lockedCourse.capacity();
        EnrollmentPolicy.Failure failure = EnrollmentPolicy.decide(
                settings.registrationOpen(), eligible, enrolled, seats);
        switch (failure) {
            case REGISTRATION_CLOSED -> throw ApiException.conflict("Course registration is currently closed.");
            case NOT_ELIGIBLE -> throw ApiException.forbidden("The student does not meet this course's year eligibility.");
            case ALREADY_ENROLLED -> throw ApiException.conflict("The student is already registered for this course.");
            case COURSE_FULL -> throw ApiException.conflict("The course has reached its seat capacity.");
            case NONE -> { }
        }
        repository.insertEnrollment("enr-" + UUID.randomUUID().toString().substring(0, 12), studentId,
                courseId, OffsetDateTime.now());
        return view(requireCourse(courseId));
    }

    public static CourseResponse view(Course course) {
        return new CourseResponse(course.id(), course.code(), course.title(), course.description(),
                course.department(), course.credits(), course.lecturerId(), course.lecturerName(),
                course.schedule(), course.room(), course.capacity(), course.enrolled(), course.term(),
                course.minYear(), course.resultStatus().name());
    }
}
