package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.security.AccountPrincipal;
import edu.group10academy.schoolbackend.service.AttendanceService;
import edu.group10academy.schoolbackend.service.CourseService;
import edu.group10academy.schoolbackend.service.ExamService;
import edu.group10academy.schoolbackend.service.ResultService;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.AttendanceSubmissionRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.CourseResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.MarkRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.MarkResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.MessageResponse;
import edu.group10academy.schoolbackend.model.SchoolRecords.StudentSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/lecturer")
public class LecturerController {
    private final CourseService courses;
    private final AttendanceService attendance;
    private final ResultService results;
    private final ExamService exams;

    public LecturerController(CourseService courses, AttendanceService attendance,
                              ResultService results, ExamService exams) {
        this.courses = courses;
        this.attendance = attendance;
        this.results = results;
        this.exams = exams;
    }

    @GetMapping("/me/courses")
    public List<CourseResponse> courses(@AuthenticationPrincipal AccountPrincipal principal) {
        return courses.lecturerCourses(principal.accountId());
    }

    @GetMapping("/courses/{courseId}/roster")
    public List<StudentSummary> roster(@AuthenticationPrincipal AccountPrincipal principal,
                                       @PathVariable String courseId) {
        return attendance.roster(courseId, principal.accountId());
    }

    @GetMapping("/courses/{courseId}/attendance")
    public List<AttendanceResponse> attendance(@AuthenticationPrincipal AccountPrincipal principal,
                                               @PathVariable String courseId) {
        return attendance.courseAttendance(courseId, principal.accountId());
    }

    @PutMapping("/courses/{courseId}/attendance")
    public List<AttendanceResponse> submitAttendance(@AuthenticationPrincipal AccountPrincipal principal,
                                                      @PathVariable String courseId,
                                                      @Valid @RequestBody AttendanceSubmissionRequest request) {
        return attendance.submit(courseId, principal.accountId(), request);
    }

    @GetMapping("/courses/{courseId}/marks")
    public List<MarkResponse> marks(@AuthenticationPrincipal AccountPrincipal principal,
                                    @PathVariable String courseId) {
        return results.courseMarks(courseId, principal.accountId());
    }

    @PutMapping("/courses/{courseId}/marks/{studentId}")
    public MarkResponse saveMark(@AuthenticationPrincipal AccountPrincipal principal, @PathVariable String courseId,
                                 @PathVariable String studentId, @Valid @RequestBody MarkRequest request) {
        return results.saveMark(courseId, studentId, principal.accountId(), request);
    }

    @PostMapping("/courses/{courseId}/results/submit")
    public MessageResponse submitResults(@AuthenticationPrincipal AccountPrincipal principal,
                                         @PathVariable String courseId) {
        return new MessageResponse(results.submitCourse(courseId, principal.accountId()));
    }

    @GetMapping("/me/exams")
    public List<ExamResponse> exams() {
        return exams.all();
    }
}
