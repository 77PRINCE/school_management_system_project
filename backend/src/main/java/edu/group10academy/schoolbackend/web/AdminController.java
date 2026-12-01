package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.Role;
import edu.group10academy.schoolbackend.security.AccountPrincipal;
import edu.group10academy.schoolbackend.service.AccountService;
import edu.group10academy.schoolbackend.service.AcademicSettingsService;
import edu.group10academy.schoolbackend.service.CourseService;
import edu.group10academy.schoolbackend.service.ExamService;
import edu.group10academy.schoolbackend.service.ResultService;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountCreateRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.AccountUpdateRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.DashboardResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.MessageResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.LecturerAssignmentRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.SettingsRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.SettingsResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.StatusRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AccountService accounts;
    private final CourseService courses;
    private final AcademicSettingsService settings;
    private final ExamService exams;
    private final ResultService results;
    private final SchoolRepository repository;

    public AdminController(AccountService accounts, CourseService courses, AcademicSettingsService settings,
                           ExamService exams, ResultService results, SchoolRepository repository) {
        this.accounts = accounts;
        this.courses = courses;
        this.settings = settings;
        this.exams = exams;
        this.results = results;
        this.repository = repository;
    }

    @GetMapping("/dashboard")
    public DashboardResponse dashboard() {
        return new DashboardResponse(repository.countActiveAccounts(Role.STUDENT),
                repository.countActiveAccounts(Role.LECTURER), repository.countCourses());
    }

    @GetMapping("/users")
    public List<AccountResponse> users(@RequestParam Role role) {
        return accounts.list(role);
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse createUser(@Valid @RequestBody AccountCreateRequest request) {
        return accounts.create(request);
    }

    @PutMapping("/users/{id}")
    public AccountResponse updateUser(@PathVariable String id, @Valid @RequestBody AccountUpdateRequest request) {
        return accounts.update(id, request);
    }

    @PatchMapping("/users/{id}/status")
    public AccountResponse updateUserStatus(@PathVariable String id, @Valid @RequestBody StatusRequest request,
                                            @org.springframework.security.core.annotation.AuthenticationPrincipal
                                            AccountPrincipal principal) {
        if (principal.accountId().equals(id) && request.status().trim().equalsIgnoreCase("deactivated")) {
            throw ApiException.badRequest("The signed-in administrator cannot deactivate their own account.");
        }
        return accounts.setStatus(id, request.status());
    }

    @GetMapping("/courses")
    public List<CourseResponse> courses() {
        return courses.allCourses();
    }

    @PostMapping("/courses")
    @ResponseStatus(HttpStatus.CREATED)
    public CourseResponse createCourse(@Valid @RequestBody CourseRequest request) {
        return courses.create(request);
    }

    @PutMapping("/courses/{courseId}")
    public CourseResponse updateCourse(@PathVariable String courseId, @Valid @RequestBody CourseRequest request) {
        return courses.update(courseId, request);
    }

    @PutMapping("/courses/{courseId}/lecturer")
    public CourseResponse assignLecturer(@PathVariable String courseId,
                                         @Valid @RequestBody LecturerAssignmentRequest request) {
        return courses.assignLecturer(courseId, request.lecturerId());
    }

    @GetMapping("/settings")
    public SettingsResponse settings() {
        return settings.get();
    }

    @PutMapping("/settings")
    public SettingsResponse updateSettings(@Valid @RequestBody SettingsRequest request) {
        return settings.update(request);
    }

    @GetMapping("/exams")
    public List<ExamResponse> exams() {
        return exams.all();
    }

    @PutMapping("/courses/{courseId}/exam")
    public ExamResponse setExam(@PathVariable String courseId, @Valid @RequestBody ExamRequest request) {
        return exams.set(courseId, request);
    }

    @PostMapping("/courses/{courseId}/results/approve")
    public MessageResponse approveResults(@PathVariable String courseId) {
        return new MessageResponse(results.approveCourse(courseId));
    }
}
