package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.error.ApiException;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.model.SchoolRecords.Exam;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamRequest;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamResponse;
import edu.group10academy.schoolbackend.web.ApiDtos.ExamsResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ExamService {
    private final SchoolRepository repository;
    private final CourseService courses;

    public ExamService(SchoolRepository repository, CourseService courses) {
        this.repository = repository;
        this.courses = courses;
    }

    public ExamsResponse forStudent(String studentId) {
        AcademicSettings settings = repository.findSettings();
        if (!settings.examTimetablePublished()) return new ExamsResponse(false, List.of());
        List<ExamResponse> exams = repository.findExamsForStudent(studentId).stream()
                .map(ExamService::view).toList();
        return new ExamsResponse(true, exams);
    }

    public List<ExamResponse> all() {
        return repository.findExams().stream().map(ExamService::view).toList();
    }

    @Transactional
    public ExamResponse set(String courseId, ExamRequest request) {
        courses.requireCourse(courseId);
        repository.saveExam("exam-" + UUID.randomUUID().toString().substring(0, 12), courseId,
                request.date(), request.time().trim(), request.venue().trim());
        return repository.findExamForCourse(courseId).map(ExamService::view).orElseThrow();
    }

    private static ExamResponse view(Exam exam) {
        return new ExamResponse(exam.courseId(), exam.courseCode(), exam.courseTitle(), exam.date(),
                exam.time(), exam.venue());
    }
}
