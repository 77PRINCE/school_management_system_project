package edu.group10academy.schoolbackend.service;

import edu.group10academy.schoolbackend.data.SchoolRepository;
import edu.group10academy.schoolbackend.model.AccountStatus;
import edu.group10academy.schoolbackend.model.ResultStatus;
import edu.group10academy.schoolbackend.model.Role;
import edu.group10academy.schoolbackend.model.SchoolRecords.AcademicSettings;
import edu.group10academy.schoolbackend.model.SchoolRecords.Course;
import edu.group10academy.schoolbackend.model.SchoolRecords.UserAccount;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;

@Component
public class DemoSeedService implements ApplicationRunner {
    private final SchoolRepository repository;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final String demoPassword;

    public DemoSeedService(SchoolRepository repository, JdbcTemplate jdbc, PasswordEncoder passwordEncoder,
                          @Value("${app.demo-password:password123}") String demoPassword) {
        this.repository = repository;
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (repository.countUsers() == 0) seed();
    }

    @Transactional
    public void reset() {
        repository.clearDemoData();
        seed();
    }

    private void seed() {
        addUser("stu-0419", "steve@group10academy.edu", Role.STUDENT, "Steve",
                "STU-2026-0419", "Computer Science", "B.Sc. Computer Science", 3,
                "+237 677 412 890", "Molyko Academic Quarter, Buea");
        addUser("stu-0428", "princewill@group10academy.edu", Role.STUDENT, "Princewill",
                "STU-2026-0428", "Computer Science", "B.Sc. Computer Science", 3,
                "+237 675 301 224", "Bonapriso Campus Annex, Douala");
        addUser("stu-0435", "anyi@group10academy.edu", Role.STUDENT, "Anyi",
                "STU-2026-0435", "ICT & Cybersecurity", "B.Sc. Cybersecurity & Networks", 2,
                "+237 699 884 112", "Bastos ICT Residence, Yaounde");
        addUser("stu-0441", "faithy@group10academy.edu", Role.STUDENT, "Faithy",
                "STU-2026-0441", "Software Engineering", "B.Eng. Software Engineering", 4,
                "+237 690 100 441", "Buea");
        addUser("stu-0452", "lemuel@group10academy.edu", Role.STUDENT, "Lemuel",
                "STU-2026-0452", "Information Systems", "B.Sc. Information Systems", 2,
                "+237 690 100 452", "Buea");
        addUser("stu-0460", "theo@group10academy.edu", Role.STUDENT, "Theo",
                "STU-2026-0460", "ICT & Cybersecurity", "B.Tech. Cloud & Network ICT", 3,
                "+237 690 100 460", "Buea");
        addUser("fac-1084", "j.vance@group10academy.edu", Role.LECTURER, "Dr. Julian Vance",
                "FAC-1084", "Computer Science", "Associate Professor", null,
                "+237 678 214 509", null);
        addUser("fac-1102", "h.lindqvist@group10academy.edu", Role.LECTURER, "Prof. Henrik Lindqvist",
                "FAC-1102", "ICT & Cybersecurity", "Senior Lecturer", null,
                "+237 677 908 311", null);
        addUser("fac-1156", "a.okafor@group10academy.edu", Role.LECTURER, "Dr. Amara Okafor",
                "FAC-1156", "Information Systems", "Assistant Professor", null,
                "+237 694 510 872", null);
        addUser("adm-0012", "e.rostova@group10academy.edu", Role.ADMIN, "Elena Rostova",
                "ADM-0012", "Office of the Registrar", "Dean of Academic Operations", null,
                null, null);
        addUser("fac-1399", "r.talla@group10academy.edu", Role.LECTURER, "Dr. Rene Talla",
                "FAC-1399", "ICT & Cybersecurity", "Former Visiting Lecturer", null,
                null, null, AccountStatus.DEACTIVATED);
        addUser("adm-0099", "k.njoh@group10academy.edu", Role.ADMIN, "K. Njoh",
                "ADM-0099", "Office of the Registrar", "Former Records Officer", null,
                null, null, AccountStatus.DEACTIVATED);

        addCourse("cs-301", "CS 301", "Algorithms & Data Structures", "Computer Science", 4,
                "fac-1084", 42, "Semester 1", null,
                "Asymptotic analysis, graph algorithms, dynamic programming, and complexity.");
        addCourse("cs-340", "CS 340", "Distributed Systems & Cloud Computing", "Computer Science", 4,
                "fac-1084", 36, "Semester 1", null,
                "Consensus protocols, replication, fault tolerance, and cloud storage.");
        addCourse("ict-245", "ICT 245", "Network Security & Cryptography", "ICT & Cybersecurity", 4,
                "fac-1102", 50, "Semester 1", null,
                "Cryptography, network security, and intrusion detection.");
        addCourse("ict-210", "ICT 210", "Database Management Systems", "Information Systems", 4,
                "fac-1156", 35, "Semester 1", null,
                "Relational modeling, SQL optimization, and database transactions.");
        addCourse("cs-210", "CS 210", "Software Engineering & Architecture", "Software Engineering", 3,
                "fac-1084", 45, "Semester 1", null,
                "Modular design, automated testing, and maintainable software systems.");
        addCourse("cs-380", "CS 380", "Edge Computing & IoT Virtualization", "Computer Science", 3,
                "fac-1084", 2, "Semester 1", 3,
                "Edge computing, telemetry gateways, and real-time scheduling.");
        addCourse("cs-490", "CS 490", "Senior ICT Systems Capstone", "Computer Science", 4,
                "fac-1084", 24, "Semester 1", 4,
                "A production software and network infrastructure capstone.");

        enroll("stu-0419", "cs-301");
        enroll("stu-0419", "cs-340");
        enroll("stu-0419", "ict-245");
        enroll("stu-0419", "ict-210");
        enroll("stu-0428", "cs-301");
        enroll("stu-0428", "cs-340");
        enroll("stu-0428", "cs-380");
        enroll("stu-0435", "cs-301");
        enroll("stu-0435", "cs-210");
        enroll("stu-0441", "cs-301");
        enroll("stu-0441", "cs-340");
        enroll("stu-0441", "cs-490");
        enroll("stu-0452", "cs-301");
        enroll("stu-0452", "cs-210");
        enroll("stu-0460", "cs-301");
        enroll("stu-0460", "cs-340");

        repository.insertSettings(new AcademicSettings(true, true, false));
        repository.saveExam("exam-cs-301", "cs-301", LocalDate.of(2026, 12, 8), "09:00 – 11:30", "ICT Amphitheatre A");
        repository.saveExam("exam-cs-340", "cs-340", LocalDate.of(2026, 12, 10), "13:00 – 15:30", "Cloud Systems Lab 112");
    }

    private void addUser(String id, String email, Role role, String fullName, String institutionalId,
                         String department, String titleOrProgram, Integer yearLevel, String phone, String address) {
        addUser(id, email, role, fullName, institutionalId, department, titleOrProgram,
                yearLevel, phone, address, AccountStatus.ACTIVE);
    }

    private void addUser(String id, String email, Role role, String fullName, String institutionalId,
                         String department, String titleOrProgram, Integer yearLevel, String phone,
                         String address, AccountStatus status) {
        String passwordHash = passwordEncoder.encode(demoPassword);
        UserAccount user = new UserAccount(id, email, passwordHash, role, fullName, institutionalId,
                department, titleOrProgram, yearLevel, status, phone, address, "", null, null);
        repository.insertAccount(user);
    }

    private void addCourse(String id, String code, String title, String department, int credits,
                           String lecturerId, int capacity, String term, Integer minYear, String description) {
        Course course = new Course(id, code, title, description, department, credits, lecturerId,
                null, "Mon / Wed · 09:00–10:30", "ICT Lab 204", capacity, 0,
                term, minYear, ResultStatus.DRAFT);
        repository.insertCourse(course);
    }

    private void enroll(String studentId, String courseId) {
        repository.insertEnrollment("seed-" + studentId + "-" + courseId, studentId, courseId, OffsetDateTime.now());
    }
}
