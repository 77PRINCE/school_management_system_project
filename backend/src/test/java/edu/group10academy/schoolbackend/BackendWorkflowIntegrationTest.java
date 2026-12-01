package edu.group10academy.schoolbackend;

import tools.jackson.databind.ObjectMapper;
import edu.group10academy.schoolbackend.service.DemoSeedService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BackendWorkflowIntegrationTest {
    @Autowired private MockMvc mvc;
    @Autowired private DemoSeedService seedService;
    @Autowired private JdbcTemplate jdbc;
    @Autowired private ObjectMapper objectMapper;

    @BeforeEach
    void resetDemo() {
        seedService.reset();
    }

    @Test
    void runsTheThreeActorCourseAttendanceAndResultsWorkflow() throws Exception {
        MockHttpSession student = login("steve@group10academy.edu", "STUDENT");
        mvc.perform(get("/api/admin/dashboard").session(student))
                .andExpect(status().isForbidden());

        mvc.perform(post("/api/student/me/enrollments").session(student)
                        .contentType(APPLICATION_JSON).content(json(Map.of("courseId", "cs-380"))))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/student/me/enrollments").session(student)
                        .contentType(APPLICATION_JSON).content(json(Map.of("courseId", "cs-380"))))
                .andExpect(status().isConflict());

        MockHttpSession lastSeatStudent = login("theo@group10academy.edu", "STUDENT");
        mvc.perform(post("/api/student/me/enrollments").session(lastSeatStudent)
                        .contentType(APPLICATION_JSON).content(json(Map.of("courseId", "cs-380"))))
                .andExpect(status().isConflict());

        MockHttpSession lecturer = login("j.vance@group10academy.edu", "LECTURER");
        mvc.perform(post("/api/lecturer/courses/cs-301/results/submit").session(lecturer))
                .andExpect(status().isConflict());

        List<String> roster = jdbc.queryForList(
                "SELECT student_id FROM enrollments WHERE course_id='cs-301' ORDER BY student_id", String.class);
        List<Map<String, String>> attendance = new ArrayList<>();
        for (int index = 0; index < roster.size(); index++) {
            attendance.add(Map.of("studentId", roster.get(index),
                    "status", index == 0 ? "LATE" : "PRESENT"));
        }
        Map<String, Object> attendanceRequest = Map.of(
                "date", "2026-11-30", "mode", "NEW", "entries", attendance);
        mvc.perform(put("/api/lecturer/courses/cs-301/attendance").session(lecturer)
                        .contentType(APPLICATION_JSON).content(json(attendanceRequest)))
                .andExpect(status().isOk());
        mvc.perform(put("/api/lecturer/courses/cs-301/attendance").session(lecturer)
                        .contentType(APPLICATION_JSON).content(json(attendanceRequest)))
                .andExpect(status().isConflict());

        for (String studentId : roster) {
            mvc.perform(put("/api/lecturer/courses/cs-301/marks/{studentId}", studentId).session(lecturer)
                            .contentType(APPLICATION_JSON)
                            .content(json(Map.of("caScore", 80, "examScore", 70))))
                    .andExpect(status().isOk());
        }
        mvc.perform(post("/api/lecturer/courses/cs-301/results/submit").session(lecturer))
                .andExpect(status().isOk());
        mvc.perform(put("/api/lecturer/courses/cs-301/marks/{studentId}", roster.get(0)).session(lecturer)
                        .contentType(APPLICATION_JSON)
                        .content(json(Map.of("caScore", 90, "examScore", 90))))
                .andExpect(status().isConflict());

        MockHttpSession unassignedLecturer = login("h.lindqvist@group10academy.edu", "LECTURER");
        mvc.perform(get("/api/lecturer/courses/cs-301/roster").session(unassignedLecturer))
                .andExpect(status().isForbidden());

        MockHttpSession admin = login("e.rostova@group10academy.edu", "ADMIN");
        mvc.perform(post("/api/admin/courses/cs-301/results/approve").session(admin))
                .andExpect(status().isOk());
        MockHttpSession studentBeforePublication = login("steve@group10academy.edu", "STUDENT");
        mvc.perform(get("/api/student/me/results").session(studentBeforePublication))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false));
        mvc.perform(put("/api/admin/settings").session(admin).contentType(APPLICATION_JSON)
                        .content(json(Map.of("registrationOpen", true,
                                "examTimetablePublished", true, "resultsPublished", true))))
                .andExpect(status().isOk());

        MockHttpSession studentAgain = login("steve@group10academy.edu", "STUDENT");
        mvc.perform(get("/api/student/me/results").session(studentAgain))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.results[0].courseCode").value("CS 301"))
                .andExpect(jsonPath("$.results[0].totalScore").value(74.0));
        mvc.perform(get("/api/student/me/exams").session(studentAgain))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(true))
                .andExpect(jsonPath("$.exams.length()").value(2));
        mvc.perform(get("/api/student/me/attendance").session(studentAgain))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSessions").value(1));
    }

    @Test
    void rejectsBadPasswordsDeactivatedAccountsAndRequestsWithoutSession() throws Exception {
        mvc.perform(get("/api/student/me/courses")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                        .content(json(Map.of("email", "steve@group10academy.edu", "password", "wrong"))))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                        .content(json(Map.of("email", "r.talla@group10academy.edu", "password", "password123"))))
                .andExpect(status().isForbidden());

        MockHttpSession admin = login("e.rostova@group10academy.edu", "ADMIN");
        MvcResult accountResult = mvc.perform(post("/api/admin/users").session(admin)
                        .contentType(APPLICATION_JSON).content(json(Map.of(
                                "role", "LECTURER", "fullName", "Demo Lecturer",
                                "email", "demo.lecturer@group10academy.edu",
                                "department", "Computer Science", "titleOrProgram", "Lecturer"))))
                .andExpect(status().isCreated())
                .andReturn();
        String lecturerId = idFrom(accountResult);

        MvcResult courseResult = mvc.perform(post("/api/admin/courses").session(admin)
                        .contentType(APPLICATION_JSON).content(json(courseRequest("CS 497", "Demo Systems"))))
                .andExpect(status().isCreated())
                .andReturn();
        String courseId = idFrom(courseResult);
        mvc.perform(put("/api/admin/courses/{courseId}/lecturer", courseId).session(admin)
                        .contentType(APPLICATION_JSON).content(json(Map.of("lecturerId", lecturerId))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lecturerId").value(lecturerId));
        mvc.perform(put("/api/admin/courses/{courseId}", courseId).session(admin)
                        .contentType(APPLICATION_JSON).content(json(courseRequest("CS 498", "Updated Demo Systems"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("CS 498"))
                .andExpect(jsonPath("$.title").value("Updated Demo Systems"));

        MockHttpSession newLecturer = login("demo.lecturer@group10academy.edu", "LECTURER");
        mvc.perform(get("/api/lecturer/me/courses").session(newLecturer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(courseId));

        MockHttpSession adminAgain = login("e.rostova@group10academy.edu", "ADMIN");
        mvc.perform(put("/api/admin/users/{id}", lecturerId).session(adminAgain)
                        .contentType(APPLICATION_JSON).content(json(Map.of(
                                "fullName", "Updated Demo Lecturer", "department", "Computer Science",
                                "titleOrProgram", "Senior Lecturer", "phone", "+237 600 000 000"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Updated Demo Lecturer"));
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch(
                                "/api/admin/users/{id}/status", lecturerId).session(adminAgain)
                        .contentType(APPLICATION_JSON).content(json(Map.of("status", "DEACTIVATED"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DEACTIVATED"));
        mvc.perform(post("/api/auth/login").contentType(APPLICATION_JSON)
                        .content(json(Map.of("email", "demo.lecturer@group10academy.edu",
                                "password", "password123"))))
                .andExpect(status().isForbidden());
    }

    private MockHttpSession login(String email, String role) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", "password123", "expectedRole", role))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value(role))
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    private String idFrom(MvcResult result) throws Exception {
        Map<?, ?> body = objectMapper.readValue(result.getResponse().getContentAsString(), Map.class);
        return body.get("id").toString();
    }

    private Map<String, Object> courseRequest(String code, String title) {
        return Map.of("code", code, "title", title, "department", "Computer Science",
                "term", "Semester 1", "schedule", "Tue / Thu · 10:00–11:30", "room", "Lab 1",
                "description", "Course used for admin workflow tests.", "credits", 3,
                "capacity", 30, "minYear", 3);
    }
}
