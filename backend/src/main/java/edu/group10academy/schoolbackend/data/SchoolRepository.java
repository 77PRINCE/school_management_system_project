package edu.group10academy.schoolbackend.data;

import edu.group10academy.schoolbackend.model.AccountStatus;
import edu.group10academy.schoolbackend.model.AttendanceStatus;
import edu.group10academy.schoolbackend.model.ResultStatus;
import edu.group10academy.schoolbackend.model.Role;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.model.SchoolRecords.Attendance;
import edu.group10academy.schoolbackend.model.SchoolRecords.Course;
import edu.group10academy.schoolbackend.model.SchoolRecords.Exam;
import edu.group10academy.schoolbackend.model.SchoolRecords.Mark;
import edu.group10academy.schoolbackend.model.SchoolRecords.StudentSummary;
import edu.group10academy.schoolbackend.model.SchoolRecords.UserAccount;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public class SchoolRepository {
    private final JdbcTemplate jdbc;

    public SchoolRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final RowMapper<UserAccount> ACCOUNT_ROW = (rs, row) -> mapAccount(rs);
    private static final RowMapper<Course> COURSE_ROW = (rs, row) -> mapCourse(rs);
    private static final RowMapper<StudentSummary> STUDENT_ROW = (rs, row) -> new StudentSummary(
            rs.getString("id"), rs.getString("institutional_id"), rs.getString("full_name"),
            rs.getString("email"), rs.getString("department"), rs.getString("title_or_program"),
            (Integer) rs.getObject("year_level"));
    private static final RowMapper<Attendance> ATTENDANCE_ROW = (rs, row) -> mapAttendance(rs);
    private static final RowMapper<Mark> MARK_ROW = (rs, row) -> mapMark(rs);
    private static final RowMapper<Exam> EXAM_ROW = (rs, row) -> mapExam(rs);

    public Optional<UserAccount> findAccountByEmail(String email) {
        return one("SELECT * FROM users WHERE LOWER(email)=LOWER(?)", ACCOUNT_ROW, email);
    }

    public Optional<UserAccount> findAccountById(String id) {
        return one("SELECT * FROM users WHERE id=?", ACCOUNT_ROW, id);
    }

    public List<UserAccount> findAccounts(Role role) {
        return jdbc.query("SELECT * FROM users WHERE role=? ORDER BY full_name", ACCOUNT_ROW, role.name());
    }

    public long countActiveAccounts(Role role) {
        Long count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM users WHERE role=? AND status='ACTIVE'", Long.class, role.name());
        return count == null ? 0 : count;
    }

    public long countCourses() {
        Long count = jdbc.queryForObject("SELECT COUNT(*) FROM courses", Long.class);
        return count == null ? 0 : count;
    }

    public long countUsers() {
        Long count = jdbc.queryForObject("SELECT COUNT(*) FROM users", Long.class);
        return count == null ? 0 : count;
    }

    public void insertAccount(UserAccount account) {
        jdbc.update("""
                INSERT INTO users (id,email,password_hash,role,full_name,institutional_id,department,
                  title_or_program,year_level,status,phone,address,emergency_contact,office_location,specialization)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, account.id(), account.email(), account.passwordHash(), account.role().name(),
                account.fullName(), account.institutionalId(), account.department(), account.titleOrProgram(),
                account.yearLevel(), account.status().name(), account.phone(), account.address(),
                account.emergencyContact(), account.officeLocation(), account.specialization());
    }

    public void updateAccountProfile(String id, String fullName, String department, String titleOrProgram,
                                     Integer yearLevel, String phone) {
        jdbc.update("""
                UPDATE users SET full_name=?,department=?,title_or_program=?,year_level=?,phone=? WHERE id=?
                """, fullName, department, titleOrProgram, yearLevel, phone, id);
    }

    public void updateStudentProfile(String id, String fullName, String phone, String address,
                                     String emergencyContact) {
        jdbc.update("""
                UPDATE users SET full_name=?,phone=?,address=?,emergency_contact=? WHERE id=?
                """, fullName, phone, address, emergencyContact, id);
    }

    public void updateAccountStatus(String id, AccountStatus status) {
        jdbc.update("UPDATE users SET status=? WHERE id=?", status.name(), id);
    }

    public List<Course> findCourses() {
        return jdbc.query(courseSql("ORDER BY c.course_code"), COURSE_ROW);
    }

    public List<Course> findCoursesForLecturer(String lecturerId) {
        return jdbc.query(courseSql("WHERE c.lecturer_id=? ORDER BY c.course_code"), COURSE_ROW, lecturerId);
    }

    public List<Course> findCoursesForStudent(String studentId) {
        return jdbc.query(courseSql("JOIN enrollments e ON e.course_id=c.id WHERE e.student_id=? ORDER BY c.course_code"),
                COURSE_ROW, studentId);
    }

    public List<Course> findAvailableCourses() {
        return jdbc.query(courseSql("ORDER BY c.course_code"), COURSE_ROW);
    }

    public Optional<Course> findCourse(String id) {
        return oneCourse(courseSql("WHERE c.id=?"), id);
    }

    public Optional<Course> lockCourse(String id) {
        List<String> rows = jdbc.query("SELECT id FROM courses WHERE id=? FOR UPDATE",
                (rs, row) -> rs.getString(1), id);
        return rows.isEmpty() ? Optional.empty() : findCourse(id);
    }

    public void insertCourse(Course course) {
        jdbc.update("""
                INSERT INTO courses (id,course_code,title,description,department,credits,lecturer_id,
                  schedule,room,capacity,term,min_year,result_status)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
                """, course.id(), course.code(), course.title(), course.description(), course.department(),
                course.credits(), course.lecturerId(), course.schedule(), course.room(), course.capacity(),
                course.term(), course.minYear(), course.resultStatus().name());
    }

    public void updateCourse(String id, String code, String title, String description, String department, int credits,
                             String schedule, String room, int capacity, String term, Integer minYear) {
        jdbc.update("""
                UPDATE courses SET course_code=?,title=?,description=?,department=?,credits=?,schedule=?,room=?,
                  capacity=?,term=?,min_year=? WHERE id=?
                """, code, title, description, department, credits, schedule, room, capacity, term, minYear, id);
    }

    public void assignLecturer(String courseId, String lecturerId) {
        jdbc.update("UPDATE courses SET lecturer_id=? WHERE id=?", lecturerId, courseId);
    }

    public boolean isEnrolled(String studentId, String courseId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM enrollments WHERE student_id=? AND course_id=?", Integer.class,
                studentId, courseId);
        return count != null && count > 0;
    }

    public int countEnrollments(String courseId) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM enrollments WHERE course_id=?", Integer.class, courseId);
        return count == null ? 0 : count;
    }

    public void insertEnrollment(String id, String studentId, String courseId, OffsetDateTime enrolledAt) {
        jdbc.update("INSERT INTO enrollments (id,student_id,course_id,enrolled_at) VALUES (?,?,?,?)",
                id, studentId, courseId, enrolledAt);
    }

    public List<StudentSummary> findRoster(String courseId) {
        return jdbc.query("""
                SELECT u.id,u.institutional_id,u.full_name,u.email,u.department,u.title_or_program,u.year_level
                FROM enrollments e JOIN users u ON u.id=e.student_id
                WHERE e.course_id=? ORDER BY u.full_name
                """, STUDENT_ROW, courseId);
    }

    public List<Attendance> findAttendanceForCourse(String courseId) {
        return jdbc.query(attendanceSql("WHERE a.course_id=? ORDER BY a.class_date DESC,u.full_name"),
                ATTENDANCE_ROW, courseId);
    }

    public List<Attendance> findAttendanceForStudent(String studentId) {
        return jdbc.query(attendanceSql("WHERE a.student_id=? ORDER BY a.class_date DESC,c.course_code"),
                ATTENDANCE_ROW, studentId);
    }

    public List<Attendance> findAttendanceForSession(String courseId, LocalDate date) {
        return jdbc.query(attendanceSql("WHERE a.course_id=? AND a.class_date=? ORDER BY u.full_name"),
                ATTENDANCE_ROW, courseId, date);
    }

    public void insertAttendance(String id, String courseId, String studentId, String lecturerId,
                                 LocalDate date, AttendanceStatus status, OffsetDateTime updatedAt) {
        jdbc.update("""
                INSERT INTO attendance_records (id,course_id,student_id,lecturer_id,class_date,status,updated_at)
                VALUES (?,?,?,?,?,?,?)
                """, id, courseId, studentId, lecturerId, date, status.name(), updatedAt);
    }

    public void updateAttendance(String courseId, String studentId, LocalDate date,
                                 String lecturerId, AttendanceStatus status, OffsetDateTime updatedAt) {
        jdbc.update("""
                UPDATE attendance_records SET lecturer_id=?,status=?,updated_at=?
                WHERE course_id=? AND student_id=? AND class_date=?
                """, lecturerId, status.name(), updatedAt, courseId, studentId, date);
    }

    public List<Mark> findMarksForCourse(String courseId) {
        return jdbc.query(markSql("WHERE m.course_id=? ORDER BY u.full_name"), MARK_ROW, courseId);
    }

    public List<Mark> findPublishedMarksForStudent(String studentId) {
        return jdbc.query(markSql("JOIN enrollments e ON e.course_id=c.id AND e.student_id=m.student_id " +
                "WHERE m.student_id=? AND c.result_status='APPROVED' ORDER BY c.course_code"), MARK_ROW, studentId);
    }

    public Optional<Mark> findMark(String courseId, String studentId) {
        return oneMark(markSql("WHERE m.course_id=? AND m.student_id=?"), courseId, studentId);
    }

    public void insertMark(Mark mark) {
        jdbc.update("""
                INSERT INTO course_marks (id,course_id,student_id,ca_score,exam_score,total_score,
                  letter_grade,grade_points,updated_at)
                VALUES (?,?,?,?,?,?,?,?,?)
                """, mark.id(), mark.courseId(), mark.studentId(), mark.caScore(), mark.examScore(),
                mark.totalScore(), mark.letterGrade(), mark.gradePoints(), mark.updatedAt());
    }

    public void updateMark(Mark mark) {
        jdbc.update("""
                UPDATE course_marks SET ca_score=?,exam_score=?,total_score=?,letter_grade=?,grade_points=?,updated_at=?
                WHERE course_id=? AND student_id=?
                """, mark.caScore(), mark.examScore(), mark.totalScore(), mark.letterGrade(), mark.gradePoints(),
                mark.updatedAt(), mark.courseId(), mark.studentId());
    }

    public int countMissingMarks(String courseId) {
        Integer count = jdbc.queryForObject("""
                SELECT COUNT(*) FROM enrollments e LEFT JOIN course_marks m
                  ON m.course_id=e.course_id AND m.student_id=e.student_id
                WHERE e.course_id=? AND m.id IS NULL
                """, Integer.class, courseId);
        return count == null ? 0 : count;
    }

    public int countCourseEnrollments(String courseId) {
        return countEnrollments(courseId);
    }

    public void updateResultStatus(String courseId, ResultStatus status) {
        jdbc.update("UPDATE courses SET result_status=? WHERE id=?", status.name(), courseId);
    }

    public List<Exam> findExamsForStudent(String studentId) {
        return jdbc.query(examSql("JOIN enrollments e ON e.course_id=c.id WHERE e.student_id=? ORDER BY x.exam_date"),
                EXAM_ROW, studentId);
    }

    public List<Exam> findExams() {
        return jdbc.query(examSql("ORDER BY x.exam_date"), EXAM_ROW);
    }

    public Optional<Exam> findExamForCourse(String courseId) {
        return oneExam(examSql("WHERE x.course_id=?"), courseId);
    }

    public void saveExam(String id, String courseId, LocalDate date, String time, String venue) {
        Optional<Exam> existing = findExamForCourse(courseId);
        if (existing.isPresent()) {
            jdbc.update("UPDATE exam_slots SET exam_date=?,exam_time=?,venue=? WHERE course_id=?",
                    date, time, venue, courseId);
        } else {
            jdbc.update("INSERT INTO exam_slots (id,course_id,exam_date,exam_time,venue) VALUES (?,?,?,?,?)",
                    id, courseId, date, time, venue);
        }
    }

    public AcademicSettings findSettings() {
        return jdbc.queryForObject("""
                SELECT registration_open,exam_timetable_published,results_published
                FROM academic_settings WHERE id='default'
                """, (rs, row) -> new AcademicSettings(
                rs.getBoolean("registration_open"), rs.getBoolean("exam_timetable_published"),
                rs.getBoolean("results_published")));
    }

    public void saveSettings(AcademicSettings settings) {
        jdbc.update("""
                UPDATE academic_settings SET registration_open=?,exam_timetable_published=?,results_published=?
                WHERE id='default'
                """, settings.registrationOpen(), settings.examTimetablePublished(), settings.resultsPublished());
    }

    public void insertSettings(AcademicSettings settings) {
        jdbc.update("""
                INSERT INTO academic_settings (id,registration_open,exam_timetable_published,results_published)
                VALUES ('default',?,?,?)
                """, settings.registrationOpen(), settings.examTimetablePublished(), settings.resultsPublished());
    }

    public void clearDemoData() {
        jdbc.update("DELETE FROM attendance_records");
        jdbc.update("DELETE FROM course_marks");
        jdbc.update("DELETE FROM exam_slots");
        jdbc.update("DELETE FROM enrollments");
        jdbc.update("DELETE FROM courses");
        jdbc.update("DELETE FROM academic_settings");
        jdbc.update("DELETE FROM users");
    }

    private Optional<UserAccount> one(String sql, RowMapper<UserAccount> mapper, Object... args) {
        List<UserAccount> rows = jdbc.query(sql, mapper, args);
        return rows.stream().findFirst();
    }

    private Optional<Course> oneCourse(String sql, Object... args) {
        return jdbc.query(sql, COURSE_ROW, args).stream().findFirst();
    }

    private Optional<Exam> oneExam(String sql, Object... args) {
        return jdbc.query(sql, EXAM_ROW, args).stream().findFirst();
    }

    private Optional<Mark> oneMark(String sql, Object... args) {
        return jdbc.query(sql, MARK_ROW, args).stream().findFirst();
    }

    private static String courseSql(String suffix) {
        return """
                SELECT c.*,l.full_name AS lecturer_name,
                  (SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id) AS enrolled
                FROM courses c LEFT JOIN users l ON l.id=c.lecturer_id
                """ + " " + suffix;
    }

    private static String attendanceSql(String suffix) {
        return """
                SELECT a.*,c.course_code,u.full_name AS student_name,u.institutional_id
                FROM attendance_records a JOIN courses c ON c.id=a.course_id
                JOIN users u ON u.id=a.student_id
                """ + " " + suffix;
    }

    private static String markSql(String suffix) {
        return """
                SELECT m.*,c.course_code,c.title AS course_title,c.credits,c.term,
                  u.full_name AS student_name,u.institutional_id
                FROM course_marks m JOIN courses c ON c.id=m.course_id
                JOIN users u ON u.id=m.student_id
                """ + " " + suffix;
    }

    private static String examSql(String suffix) {
        return """
                SELECT x.*,c.course_code,c.title AS course_title
                FROM exam_slots x JOIN courses c ON c.id=x.course_id
                """ + " " + suffix;
    }

    private static UserAccount mapAccount(ResultSet rs) throws SQLException {
        return new UserAccount(rs.getString("id"), rs.getString("email"), rs.getString("password_hash"),
                Role.valueOf(rs.getString("role")), rs.getString("full_name"), rs.getString("institutional_id"),
                rs.getString("department"), rs.getString("title_or_program"),
                (Integer) rs.getObject("year_level"), AccountStatus.valueOf(rs.getString("status")),
                rs.getString("phone"), rs.getString("address"), rs.getString("emergency_contact"),
                rs.getString("office_location"), rs.getString("specialization"));
    }

    private static Course mapCourse(ResultSet rs) throws SQLException {
        Integer minYear = (Integer) rs.getObject("min_year");
        return new Course(rs.getString("id"), rs.getString("course_code"), rs.getString("title"),
                rs.getString("description"), rs.getString("department"), rs.getInt("credits"),
                rs.getString("lecturer_id"), rs.getString("lecturer_name"), rs.getString("schedule"),
                rs.getString("room"), rs.getInt("capacity"), rs.getInt("enrolled"), rs.getString("term"),
                minYear, ResultStatus.valueOf(rs.getString("result_status")));
    }

    private static Attendance mapAttendance(ResultSet rs) throws SQLException {
        return new Attendance(rs.getString("id"), rs.getString("course_id"), rs.getString("course_code"),
                rs.getString("student_id"), rs.getString("student_name"), rs.getString("institutional_id"),
                rs.getString("lecturer_id"), rs.getObject("class_date", LocalDate.class),
                AttendanceStatus.valueOf(rs.getString("status")), rs.getObject("updated_at", OffsetDateTime.class));
    }

    private static Mark mapMark(ResultSet rs) throws SQLException {
        return new Mark(rs.getString("id"), rs.getString("course_id"), rs.getString("course_code"),
                rs.getString("course_title"), rs.getString("student_id"), rs.getString("student_name"),
                rs.getString("institutional_id"), rs.getBigDecimal("ca_score"), rs.getBigDecimal("exam_score"),
                rs.getBigDecimal("total_score"), rs.getString("letter_grade"), rs.getBigDecimal("grade_points"),
                rs.getInt("credits"), rs.getString("term"), rs.getObject("updated_at", OffsetDateTime.class));
    }

    private static Exam mapExam(ResultSet rs) throws SQLException {
        return new Exam(rs.getString("id"), rs.getString("course_id"), rs.getString("course_code"),
                rs.getString("course_title"), rs.getObject("exam_date", LocalDate.class),
                rs.getString("exam_time"), rs.getString("venue"));
    }
}
