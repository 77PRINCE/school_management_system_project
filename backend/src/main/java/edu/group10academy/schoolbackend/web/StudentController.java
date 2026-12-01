package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.security.AccountPrincipal;
import edu.group10academy.schoolbackend.service.AccountService;
import edu.group10academy.schoolbackend.service.AttendanceService;
import edu.group10academy.schoolbackend.service.CourseService;
import edu.group10academy.schoolbackend.service.ExamService;
import edu.group10academy.schoolbackend.service.ResultService;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceSummaryResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.EnrollmentRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamsResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.ProfileUpdateRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.ResultsResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/student/me")
public class StudentController {
    private final AccountService accounts;
    private final CourseService courses;
    private final AttendanceService attendance;
    private final ResultService results;
    private final ExamService exams;

    public StudentController(AccountService accounts, CourseService courses, AttendanceService attendance,
                             ResultService results, ExamService exams) {
        this.accounts = accounts;
        this.courses = courses;
        this.attendance = attendance;
        this.results = results;
        this.exams = exams;
    }

    @GetMapping("/profile")
    public AccountResponse profile(@AuthenticationPrincipal AccountPrincipal principal) {
        return accounts.view(accounts.requireAccount(principal.accountId()));
    }

    @PutMapping("/profile")
    public AccountResponse updateProfile(@AuthenticationPrincipal AccountPrincipal principal,
                                         @Valid @RequestBody ProfileUpdateRequest request) {
        return accounts.updateOwnStudentProfile(principal.accountId(), request);
    }

    @GetMapping("/courses")
    public List<CourseResponse> registeredCourses(@AuthenticationPrincipal AccountPrincipal principal) {
        return courses.studentCourses(principal.accountId());
    }

    @GetMapping("/courses/available")
    public List<CourseResponse> availableCourses() {
        return courses.availableCourses();
    }

    @PostMapping("/enrollments")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse enroll(@AuthenticationPrincipal AccountPrincipal principal,
                                 @Valid @RequestBody EnrollmentRequest request) {
        return courses.registerStudent(principal.accountId(), request.courseId());
    }

    @GetMapping("/attendance")
    public AttendanceSummaryResponse attendance(@AuthenticationPrincipal AccountPrincipal principal) {
        return attendance.studentAttendance(principal.accountId());
    }

    @GetMapping("/results")
    public ResultsResponse results(@AuthenticationPrincipal AccountPrincipal principal) {
        return results.studentResults(principal.accountId());
    }

    @GetMapping("/exams")
    public ExamsResponse exams(@AuthenticationPrincipal AccountPrincipal principal) {
        return exams.forStudent(principal.accountId());
    }
}
