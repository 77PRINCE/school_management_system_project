import {
  AcademicSettings,
  AttendanceEntry,
  AttendanceStatus,
  AuthAccount,
  Course,
  CourseMarkRecord,
  CourseResultStatus,
  DirectoryMember,
  ExamSlot,
  GradeRecord,
  StudentProfile,
  UserRole,
} from './school-types';

const API_BASE_URL = (process.env.NEXT_PUBLIC_SCHOOL_API_URL || 'http://localhost:8080').replace(/\/$/, '');

export class SchoolApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'SchoolApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new SchoolApiError(
      `Cannot reach the local backend at ${API_BASE_URL}. Start it with ./gradlew bootRun.`
    );
  }

  const text = await response.text();
  let body: unknown;
  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = undefined;
    }
  }
  if (!response.ok) {
    const message =
      body && typeof body === 'object' && 'message' in body && typeof body.message === 'string'
        ? body.message
        : `The backend request failed (${response.status}).`;
    throw new SchoolApiError(message, response.status);
  }
  return body as T;
}

interface ApiAccount {
  id: string;
  role: 'STUDENT' | 'LECTURER' | 'ADMIN';
  fullName: string;
  email: string;
  institutionalId: string;
  department: string;
  titleOrProgram: string;
  yearLevel: number | null;
  status: 'ACTIVE' | 'DEACTIVATED';
  phone: string | null;
  address: string | null;
  emergencyContact: string | null;
  officeLocation: string | null;
  specialization: string | null;
}

interface ApiCourse {
  id: string;
  code: string;
  title: string;
  description: string;
  department: string;
  credits: number;
  lecturerId: string | null;
  lecturerName: string | null;
  schedule: string;
  room: string;
  capacity: number;
  enrolled: number;
  term: string;
  minYear: number | null;
  resultStatus: 'DRAFT' | 'SUBMITTED' | 'APPROVED';
}

interface ApiAttendance {
  courseId: string;
  courseCode: string;
  studentId: string;
  studentName: string;
  institutionalId: string;
  date: string;
  status: 'PRESENT' | 'LATE' | 'EXCUSED' | 'ABSENT';
}

interface ApiMark {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  studentId: string;
  studentName: string;
  caScore: number;
  examScore: number;
  totalScore: number;
  letterGrade: string;
  gradePoints: number;
  credits: number;
  term: string;
}

interface ApiRosterStudent {
  id: string;
  institutionalId: string;
  fullName: string;
  email: string;
  department: string;
  titleOrProgram: string;
  yearLevel: number | null;
}

interface ApiExam {
  courseId: string;
  courseCode: string;
  courseTitle: string;
  date: string;
  time: string;
  venue: string;
}

interface ApiSettings {
  registrationOpen: boolean;
  examTimetablePublished: boolean;
  resultsPublished: boolean;
}

interface ApiResults {
  results: ApiMark[];
  gpa: number;
  available: boolean;
}

interface ApiExams {
  exams: ApiExam[];
  available: boolean;
}

interface ApiAttendanceSummary {
  records: ApiAttendance[];
  attendedSessions: number;
  totalSessions: number;
  percentage: number;
}

export interface BackendSnapshot {
  userAccounts?: AuthAccount[];
  courses?: Course[];
  studentCourseIdsByStudent?: Record<string, string[]>;
  grades?: GradeRecord[];
  attendance?: AttendanceEntry[];
  submittedAttendanceSessions?: string[];
  courseMarks?: CourseMarkRecord[];
  courseResultStatuses?: Record<string, 'Draft' | 'Submitted' | 'Approved'>;
  directory?: DirectoryMember[];
  exams?: ExamSlot[];
  profiles?: Record<string, StudentProfile>;
  settings?: Partial<Pick<AcademicSettings, 'registrationOpen' | 'examTimetablePublished' | 'resultsPublished'>>;
}

export function mapApiAccount(user: ApiAccount): AuthAccount {
  const role = user.role.toLowerCase() as UserRole;
  return {
    id: user.id,
    role,
    name: user.fullName,
    email: user.email,
    password: '',
    institutionalId: user.institutionalId,
    titleOrProgram: user.titleOrProgram,
    department: user.department,
    avatarKey: role,
    yearLevel: user.yearLevel ?? undefined,
    status: user.status === 'ACTIVE' ? 'Active' : 'Deactivated',
  };
}

function mapCourse(course: ApiCourse): Course {
  return {
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    department: course.department,
    credits: course.credits,
    lecturerId: course.lecturerId || '',
    lecturerName: course.lecturerName || 'Unassigned',
    schedule: course.schedule,
    room: course.room,
    capacity: course.capacity,
    enrolled: course.enrolled,
    term: course.term,
    minYear: course.minYear ?? undefined,
    level: course.minYear ? `Year ${course.minYear}` : undefined,
  };
}

function mapAttendance(record: ApiAttendance): AttendanceEntry {
  const status = record.status.toLowerCase() as Lowercase<ApiAttendance['status']>;
  return {
    studentId: record.studentId,
    studentName: record.studentName,
    institutionalId: record.institutionalId,
    courseId: record.courseId,
    date: record.date,
    status: (status.charAt(0).toUpperCase() + status.slice(1)) as AttendanceStatus,
  };
}

function mapMark(mark: ApiMark, institutionalId = mark.studentId): CourseMarkRecord {
  return {
    id: `mark-${mark.courseId}-${mark.studentId}`,
    courseId: mark.courseId,
    courseCode: mark.courseCode,
    studentId: mark.studentId,
    studentName: mark.studentName,
    institutionalId,
    caScore: mark.caScore,
    examScore: mark.examScore,
    totalScore: mark.totalScore,
    letterGrade: mark.letterGrade,
    gradePoints: mark.gradePoints,
  };
}

function mapGrade(mark: ApiMark): GradeRecord {
  return {
    id: `grade-${mark.courseId}-${mark.studentId}`,
    courseCode: mark.courseCode,
    courseTitle: mark.courseTitle,
    credits: mark.credits,
    term: mark.term,
    midterm: mark.caScore,
    coursework: mark.caScore,
    finalExam: mark.examScore,
    currentPercent: mark.totalScore,
    letterGrade: mark.letterGrade,
    gradePoints: mark.gradePoints,
  };
}

function mapExam(exam: ApiExam): ExamSlot {
  return {
    id: `exam-${exam.courseId}`,
    courseId: exam.courseId,
    courseCode: exam.courseCode,
    courseTitle: exam.courseTitle,
    date: exam.date,
    time: exam.time,
    venue: exam.venue,
    seatRange: '',
    updatedAt: '',
  };
}

function mapResultStatus(status: ApiCourse['resultStatus']): CourseResultStatus {
  switch (status) {
    case 'SUBMITTED':
      return 'Submitted';
    case 'APPROVED':
      return 'Approved';
    default:
      return 'Draft';
  }
}

function mapDirectoryMember(user: ApiAccount): DirectoryMember {
  const role = user.role === 'STUDENT' ? 'Student' : 'Lecturer';
  return {
    id: user.id,
    institutionalId: user.institutionalId,
    name: user.fullName,
    email: user.email,
    role,
    department: user.department,
    programOrTitle: user.titleOrProgram,
    status: user.status === 'ACTIVE' ? 'Active' : 'Deactivated',
    yearOrTenure: user.yearLevel ? `Year ${user.yearLevel}` : user.titleOrProgram,
  };
}

function mapRosterMember(user: ApiRosterStudent): DirectoryMember {
  return {
    id: user.id,
    institutionalId: user.institutionalId,
    name: user.fullName,
    email: user.email,
    role: 'Student',
    department: user.department,
    programOrTitle: user.titleOrProgram,
    status: 'Active',
    yearOrTenure: user.yearLevel ? `Year ${user.yearLevel}` : user.titleOrProgram,
  };
}

export const schoolApi = {
  login(email: string, password: string, role?: UserRole) {
    return request<{ user: ApiAccount; message: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, expectedRole: role?.toUpperCase() }),
    });
  },

  currentUser() {
    return request<ApiAccount>('/api/me');
  },

  logout() {
    return request<{ message: string }>('/api/auth/logout', { method: 'POST' });
  },

  studentProfileUpdate(body: {
    fullName: string;
    phone: string;
    address: string;
    emergencyContact: string;
  }) {
    return request<ApiAccount>('/api/student/me/profile', {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  studentEnroll(courseId: string) {
    return request<ApiCourse>('/api/student/me/enrollments', {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
  },

  submitAttendance(courseId: string, date: string, mode: 'NEW' | 'UPDATE', entries: { studentId: string; status: string }[]) {
    return request<ApiAttendance[]>(`/api/lecturer/courses/${encodeURIComponent(courseId)}/attendance`, {
      method: 'PUT',
      body: JSON.stringify({ date, mode, entries }),
    });
  },

  saveMark(courseId: string, studentId: string, caScore: number, examScore: number) {
    return request<ApiMark>(`/api/lecturer/courses/${encodeURIComponent(courseId)}/marks/${encodeURIComponent(studentId)}`, {
      method: 'PUT',
      body: JSON.stringify({ caScore, examScore }),
    });
  },

  submitResults(courseId: string) {
    return request<{ message: string }>(`/api/lecturer/courses/${encodeURIComponent(courseId)}/results/submit`, {
      method: 'POST',
    });
  },

  approveResults(courseId: string) {
    return request<{ message: string }>(`/api/admin/courses/${encodeURIComponent(courseId)}/results/approve`, {
      method: 'POST',
    });
  },

  createUser(body: {
    role: string;
    fullName: string;
    email: string;
    department: string;
    titleOrProgram: string;
    yearLevel?: number;
  }) {
    return request<ApiAccount>('/api/admin/users', { method: 'POST', body: JSON.stringify(body) });
  },

  updateUserStatus(id: string, status: 'ACTIVE' | 'DEACTIVATED') {
    return request<ApiAccount>(`/api/admin/users/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  updateUser(id: string, body: {
    fullName: string;
    department: string;
    titleOrProgram: string;
    yearLevel?: number;
  }) {
    return request<ApiAccount>(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  createCourse(body: CourseRequestBody) {
    return request<ApiCourse>('/api/admin/courses', { method: 'POST', body: JSON.stringify(body) });
  },

  updateCourse(id: string, body: CourseRequestBody) {
    return request<ApiCourse>(`/api/admin/courses/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  assignLecturer(courseId: string, lecturerId: string) {
    return request<ApiCourse>(`/api/admin/courses/${encodeURIComponent(courseId)}/lecturer`, {
      method: 'PUT',
      body: JSON.stringify({ lecturerId }),
    });
  },

  updateSettings(settings: Pick<AcademicSettings, 'registrationOpen' | 'examTimetablePublished' | 'resultsPublished'>) {
    return request<ApiSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
  },

  setExam(courseId: string, body: { date: string; time: string; venue: string }) {
    return request<ApiExam>(`/api/admin/courses/${encodeURIComponent(courseId)}/exam`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  },

  demoReset() {
    return request<{ message: string }>('/api/demo/reset', { method: 'POST' });
  },
};

export interface CourseRequestBody {
  code: string;
  title: string;
  department: string;
  term: string;
  schedule: string;
  room: string;
  description: string;
  credits: number;
  capacity: number;
  minYear?: number;
}

export async function loadBackendSnapshot(user: AuthAccount): Promise<BackendSnapshot> {
  if (user.role === 'student') {
    const [profile, registeredCourses, availableCourses, attendanceResponse, resultsResponse, examsResponse] =
      await Promise.all([
        request<ApiAccount>('/api/student/me/profile'),
        request<ApiCourse[]>('/api/student/me/courses'),
        request<ApiCourse[]>('/api/student/me/courses/available'),
        request<ApiAttendanceSummary>('/api/student/me/attendance'),
        request<ApiResults>('/api/student/me/results'),
        request<ApiExams>('/api/student/me/exams'),
      ]);
    const courseMarks = resultsResponse.results.map((mark) => mapMark(mark, profile.institutionalId));
    const marks = resultsResponse.results.map(mapGrade);
    const sessionRows = attendanceResponse.records.map(mapAttendance);
    return {
      courses: [...registeredCourses, ...availableCourses].map(mapCourse),
      studentCourseIdsByStudent: { [user.id]: registeredCourses.map((course) => course.id) },
      attendance: sessionRows,
      submittedAttendanceSessions: Array.from(new Set(sessionRows.map((row) => `${row.courseId}::${row.date}`))),
      courseMarks,
      grades: marks,
      exams: examsResponse.exams.map(mapExam),
      profiles: {
        [user.id]: {
          studentId: user.id,
          institutionalId: profile.institutionalId,
          fullName: profile.fullName,
          email: profile.email,
          phone: profile.phone || '',
          address: profile.address || '',
          emergencyContact: profile.emergencyContact || '',
          department: profile.department,
          program: profile.titleOrProgram,
          yearLevel: profile.yearLevel || 1,
          advisor: 'Academic Advisor',
        },
      },
      settings: { examTimetablePublished: examsResponse.available },
    };
  }

  if (user.role === 'lecturer') {
    const [apiCourses, apiExams] = await Promise.all([
      request<ApiCourse[]>('/api/lecturer/me/courses'),
      request<ApiExam[]>('/api/lecturer/me/exams'),
    ]);
    const perCourse = await Promise.all(apiCourses.map(async (course) => {
      const path = `/api/lecturer/courses/${encodeURIComponent(course.id)}`;
      const [roster, attendance, marks] = await Promise.all([
        request<ApiRosterStudent[]>(`${path}/roster`),
        request<ApiAttendance[]>(`${path}/attendance`),
        request<ApiMark[]>(`${path}/marks`),
      ]);
      return { course, roster, attendance, marks };
    }));
    const rosterMembers = new Map<string, ApiRosterStudent>();
    const studentCourseIdsByStudent: Record<string, string[]> = {};
    const attendance = perCourse.flatMap((item) => item.attendance.map(mapAttendance));
    for (const item of perCourse) {
      for (const student of item.roster) {
        rosterMembers.set(student.id, student);
        studentCourseIdsByStudent[student.id] = [
          ...(studentCourseIdsByStudent[student.id] || []),
          item.course.id,
        ];
      }
    }
    const directory = Array.from(rosterMembers.values()).map(mapRosterMember);
    const courseMarks = perCourse.flatMap((item) => item.marks.map((mark) =>
      mapMark(mark, rosterMembers.get(mark.studentId)?.institutionalId || mark.studentId)
    ));
    return {
      courses: apiCourses.map(mapCourse),
      directory,
      studentCourseIdsByStudent,
      attendance,
      submittedAttendanceSessions: Array.from(new Set(attendance.map((row) => `${row.courseId}::${row.date}`))),
      courseMarks,
      exams: apiExams.map(mapExam),
      courseResultStatuses: Object.fromEntries(
        apiCourses.map((course) => [course.id, mapResultStatus(course.resultStatus)])
      ),
    };
  }

  const [apiCourses, studentUsers, lecturerUsers, adminUsers, settings, exams] = await Promise.all([
    request<ApiCourse[]>('/api/admin/courses'),
    request<ApiAccount[]>('/api/admin/users?role=STUDENT'),
    request<ApiAccount[]>('/api/admin/users?role=LECTURER'),
    request<ApiAccount[]>('/api/admin/users?role=ADMIN'),
    request<ApiSettings>('/api/admin/settings'),
    request<ApiExam[]>('/api/admin/exams'),
  ]);
  const users = [...studentUsers, ...lecturerUsers, ...adminUsers];
  return {
    courses: apiCourses.map(mapCourse),
    userAccounts: users.map(mapApiAccount),
    directory: [...studentUsers, ...lecturerUsers].map(mapDirectoryMember),
    exams: exams.map(mapExam),
    courseResultStatuses: Object.fromEntries(
      apiCourses.map((course) => [course.id, mapResultStatus(course.resultStatus)])
    ),
    settings,
  };
}
