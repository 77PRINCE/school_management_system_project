'use client';

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import {
  AcademicLevelRecord,
  AcademicSessionRecord,
  AcademicSettings,
  Announcement,
  Assignment,
  AttendanceEntry,
  AttendanceStatus,
  AuditLogEntry,
  AuthAccount,
  Course,
  CourseMarkRecord,
  CourseMaterial,
  CourseResultStatus,
  DepartmentRecord,
  DirectoryMember,
  EnrollmentRequest,
  ExamSlot,
  GradeRecord,
  LecturerMessage,
  LecturerProfile,
  NotificationItem,
  PaymentTransaction,
  StudentProfile,
  TranscriptRequest,
  TuitionRecord,
  UserRole,
} from './school-types';
import {
  ADMIN_ACCOUNTS,
  DEMO_ACCOUNTS,
  INITIAL_ACADEMIC_LEVELS,
  INITIAL_ACADEMIC_SESSIONS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_COURSES,
  INITIAL_COURSE_MARKS,
  INITIAL_DEPARTMENTS,
  INITIAL_DIRECTORY,
  INITIAL_ENROLLMENT_REQUESTS,
  INITIAL_EXAMS,
  INITIAL_GRADES,
  INITIAL_LECTURER_MESSAGES,
  INITIAL_LECTURER_PROFILES,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PROFILES,
  INITIAL_RESULT_STATUSES,
  INITIAL_SETTINGS,
  INITIAL_STUDENT_COURSE_IDS,
  INITIAL_SUBMITTED_SESSIONS,
  INITIAL_TRANSCRIPT_REQUESTS,
  INITIAL_TUITION,
  LECTURER_ACCOUNTS,
  STUDENT_ACCOUNTS,
  scoreToGrade,
} from './school-data';
import { BackendSnapshot, loadBackendSnapshot, mapApiAccount, schoolApi } from './school-api';

interface SchoolContextValue {
  isHydrated: boolean;
  currentUser: AuthAccount | null;
  sessionExpiredNotice: boolean;
  mustChangePassword: boolean;
  clearSessionExpiredNotice: () => void;
  login: (
    email: string,
    password: string,
    expectedRole?: UserRole
  ) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  logout: () => Promise<void>;
  expireSession: () => void;
  completeForcedPasswordChange: (
    newPassword: string,
    confirmPassword: string
  ) => { ok: boolean; error?: string };

  userAccounts: AuthAccount[];
  forcePasswordResetByEmail: Record<string, boolean>;
  courses: Course[];
  studentCourseIds: string[];
  studentCourseIdsByStudent: Record<string, string[]>;
  assignments: Assignment[];
  grades: GradeRecord[];
  attendance: AttendanceEntry[];
  submittedAttendanceSessions: string[];
  courseMarks: CourseMarkRecord[];
  courseResultStatuses: Record<string, CourseResultStatus>;
  directory: DirectoryMember[];
  departments: DepartmentRecord[];
  academicLevels: AcademicLevelRecord[];
  academicSessions: AcademicSessionRecord[];
  auditLogs: AuditLogEntry[];
  tuition: TuitionRecord[];
  payments: PaymentTransaction[];
  enrollmentRequests: EnrollmentRequest[];
  transcriptRequests: TranscriptRequest[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  exams: ExamSlot[];
  materials: CourseMaterial[];
  profiles: Record<string, StudentProfile>;
  lecturerProfiles: Record<string, LecturerProfile>;
  lecturerMessages: LecturerMessage[];
  settings: AcademicSettings;

  submitAssignment: (assignmentId: string, note: string) => void;
  registerCourse: (courseId: string) => Promise<{ ok: boolean; error?: string }>;
  dropCourse: (courseId: string) => void;
  requestCourseChange: (courseId: string, type: 'Add Course' | 'Drop Course', reason: string) => void;
  gradeAssignment: (
    assignmentId: string,
    score: number,
    feedback: string
  ) => { ok: boolean; error?: string };
  setAttendanceStatus: (courseId: string, studentId: string, date: string, status: AttendanceStatus) => void;
  markAllPresent: (courseId: string, date: string) => void;
  submitCourseAttendance: (
    courseId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus | '' }[],
    mode: 'new' | 'update'
  ) => Promise<{ ok: boolean; error?: string }>;
  saveStudentMark: (
    courseId: string,
    studentId: string,
    caRaw: string,
    examRaw: string
  ) => Promise<{ ok: boolean; error?: string }>;
  calculateCourseGrades: (courseId: string) => Promise<{ ok: boolean; error?: string; count?: number }>;
  submitCourseResults: (courseId: string) => Promise<{ ok: boolean; error?: string }>;
  approveCourseResults: (courseId: string) => Promise<{ ok: boolean; error?: string }>;
  uploadCourseMaterial: (payload: {
    courseId: string;
    title: string;
    type: CourseMaterial['type'];
    fileName: string;
    sizeBytes: number;
    contentPreview: string;
  }) => { ok: boolean; error?: string };
  deleteCourseMaterial: (materialId: string) => { ok: boolean; error?: string };
  createAssignment: (payload: {
    courseId: string;
    title: string;
    dueDate: string;
    weight: string;
    description: string;
  }) => { ok: boolean; error?: string };
  updateAssignmentDetails: (
    assignmentId: string,
    updates: { title: string; dueDate: string; weight: string; description?: string }
  ) => { ok: boolean; error?: string };
  deleteAssignmentItem: (assignmentId: string) => { ok: boolean; error?: string };
  publishAnnouncement: (payload: Omit<Announcement, 'id' | 'date'>) => { ok: boolean; error?: string };
  updateAnnouncement: (
    id: string,
    updates: { title: string; body: string; audience: string; category: Announcement['category'] }
  ) => { ok: boolean; error?: string };
  deleteAnnouncement: (id: string) => { ok: boolean; error?: string };
  sendStudentMessage: (payload: {
    courseId: string;
    subject: string;
    body: string;
  }) => { ok: boolean; error?: string };
  replyToStudentMessage: (messageId: string, replyText: string) => { ok: boolean; error?: string };

  addDirectoryMember: (member: Omit<DirectoryMember, 'id'>) => Promise<{ ok: boolean; error?: string }>;
  updateDirectoryMember: (
    memberId: string,
    updates: {
      name: string;
      email: string;
      department: string;
      programOrTitle: string;
      yearOrTenure: string;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  updateMemberStatus: (memberId: string, status: DirectoryMember['status']) => Promise<{ ok: boolean; error?: string }>;
  removeMember: (memberId: string) => { ok: boolean; error?: string };

  addCourse: (course: Omit<Course, 'id' | 'enrolled'>) => Promise<{ ok: boolean; error?: string }>;
  updateCourseDetails: (
    courseId: string,
    updates: {
      title: string;
      department: string;
      credits: number;
      schedule: string;
      room: string;
      capacity: number;
      level: string;
    }
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteCourse: (courseId: string) => { ok: boolean; error?: string };
  assignLecturerToCourse: (courseId: string, lecturerId: string) => Promise<{ ok: boolean; error?: string }>;

  createDepartment: (payload: {
    code: string;
    name: string;
    headOfDepartment: string;
    building: string;
  }) => { ok: boolean; error?: string };
  updateDepartment: (
    id: string,
    updates: { code: string; name: string; headOfDepartment: string; building: string }
  ) => { ok: boolean; error?: string };

  createAcademicLevel: (payload: { code: string; label: string; minCredits: number }) => {
    ok: boolean;
    error?: string;
  };
  createAcademicSession: (payload: {
    name: string;
    semester: AcademicSessionRecord['semester'];
    startDate: string;
    endDate: string;
  }) => { ok: boolean; error?: string };
  updateAcademicSessionDates: (
    id: string,
    updates: { startDate: string; endDate: string }
  ) => { ok: boolean; error?: string };
  setActiveAcademicSession: (id: string) => void;

  createUserAccount: (payload: {
    name: string;
    email: string;
    role: string;
    department: string;
    titleOrProgram: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  assignUserRole: (accountId: string, role: string) => { ok: boolean; error?: string };
  setAccountStatus: (accountId: string, status: 'Active' | 'Deactivated') => Promise<{
    ok: boolean;
    error?: string;
  }>;
  initiateUserPasswordReset: (identifier: string) => { ok: boolean; error?: string };
  requirePasswordChangeNextLogin: (identifier: string) => { ok: boolean; error?: string };

  resolveEnrollmentRequest: (requestId: string, decision: 'Approved' | 'Declined') => void;
  markTuitionPaid: (tuitionId: string) => void;
  updateStudentProfile: (
    studentId: string,
    updates: { fullName: string; phone: string; address: string; emergencyContact: string }
  ) => Promise<{ ok: boolean; error?: string }>;
  updateLecturerProfile: (
    lecturerId: string,
    updates: { fullName: string; phone: string; officeLocation: string; specialization: string }
  ) => { ok: boolean; error?: string };
  changePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => { ok: boolean; error?: string };
  processFeePayment: (payload: {
    amount: number;
    method: PaymentTransaction['method'];
    reference: string;
    outcome: 'confirm' | 'fail' | 'cancel';
  }) => { ok: boolean; error?: string; transaction?: PaymentTransaction };
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  requestTranscript: (payload: {
    deliveryMethod: TranscriptRequest['deliveryMethod'];
    recipient: string;
    purpose: string;
  }) => { ok: boolean; error?: string };
  resolveTranscriptRequest: (requestId: string, status: TranscriptRequest['status']) => void;
  toggleAcademicSetting: (key: 'registrationOpen' | 'examTimetablePublished' | 'resultsPublished') => Promise<{
    ok: boolean;
    error?: string;
  }>;
  updateSystemSettings: (updates: {
    maxCourseLoadCredits: number;
    maxUploadSizeMb: number;
    passMarkPercent: number;
    defaultTuitionFcfa: number;
    academicEmailDomain: string;
  }) => { ok: boolean; error?: string };
  updateExamSlot: (examId: string, updates: { date: string; time: string; venue: string }) => Promise<{
    ok: boolean;
    error?: string;
  }>;
  resetDemoData: () => void;
}

const STORAGE_KEY_USER = 'group10_academy_user_v6';
const STORAGE_KEY_STATE = 'group10_academy_state_v6';

const SUPPORTED_MATERIAL_EXTENSIONS = ['.pdf', '.txt', '.docx', '.pptx', '.zip'];

function backendErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

interface PersistedState {
  userAccounts: AuthAccount[];
  forcePasswordResetByEmail: Record<string, boolean>;
  courses: Course[];
  studentCourseIdsByStudent: Record<string, string[]>;
  assignments: Assignment[];
  grades: GradeRecord[];
  attendance: AttendanceEntry[];
  submittedAttendanceSessions: string[];
  courseMarks: CourseMarkRecord[];
  courseResultStatuses: Record<string, CourseResultStatus>;
  directory: DirectoryMember[];
  departments: DepartmentRecord[];
  academicLevels: AcademicLevelRecord[];
  academicSessions: AcademicSessionRecord[];
  auditLogs: AuditLogEntry[];
  tuition: TuitionRecord[];
  payments: PaymentTransaction[];
  enrollmentRequests: EnrollmentRequest[];
  transcriptRequests: TranscriptRequest[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  exams: ExamSlot[];
  materials: CourseMaterial[];
  profiles: Record<string, StudentProfile>;
  lecturerProfiles: Record<string, LecturerProfile>;
  lecturerMessages: LecturerMessage[];
  settings: AcademicSettings;
  passwordsByEmail: Record<string, string>;
}

const ALL_ACCOUNTS: AuthAccount[] = [
  ...DEMO_ACCOUNTS,
  ...STUDENT_ACCOUNTS.filter((s) => !DEMO_ACCOUNTS.some((d) => d.id === s.id)),
  ...LECTURER_ACCOUNTS.filter((l) => !DEMO_ACCOUNTS.some((d) => d.id === l.id)),
  ...ADMIN_ACCOUNTS.filter((a) => !DEMO_ACCOUNTS.some((d) => d.id === a.id)),
];

const DEFAULT_PASSWORDS: Record<string, string> = Object.fromEntries(
  ALL_ACCOUNTS.map((a) => [a.email.toLowerCase(), a.password])
);

const DEFAULT_STATE: PersistedState = {
  userAccounts: ALL_ACCOUNTS,
  forcePasswordResetByEmail: {},
  courses: INITIAL_COURSES,
  studentCourseIdsByStudent: {
    'stu-0419': INITIAL_STUDENT_COURSE_IDS,
    'stu-0428': ['cs-301', 'cs-340'],
    'stu-0435': ['cs-301', 'cs-210'],
    'stu-0441': ['cs-301', 'cs-340', 'cs-490'],
    'stu-0452': ['cs-301', 'cs-210'],
    'stu-0460': ['cs-301', 'cs-340'],
  },
  assignments: INITIAL_ASSIGNMENTS,
  grades: INITIAL_GRADES,
  attendance: INITIAL_ATTENDANCE,
  submittedAttendanceSessions: INITIAL_SUBMITTED_SESSIONS,
  courseMarks: INITIAL_COURSE_MARKS,
  courseResultStatuses: INITIAL_RESULT_STATUSES,
  directory: INITIAL_DIRECTORY,
  departments: INITIAL_DEPARTMENTS,
  academicLevels: INITIAL_ACADEMIC_LEVELS,
  academicSessions: INITIAL_ACADEMIC_SESSIONS,
  auditLogs: INITIAL_AUDIT_LOGS,
  tuition: INITIAL_TUITION,
  payments: INITIAL_PAYMENTS,
  enrollmentRequests: INITIAL_ENROLLMENT_REQUESTS,
  transcriptRequests: INITIAL_TRANSCRIPT_REQUESTS,
  announcements: INITIAL_ANNOUNCEMENTS,
  notifications: INITIAL_NOTIFICATIONS,
  exams: INITIAL_EXAMS,
  materials: INITIAL_MATERIALS,
  profiles: INITIAL_PROFILES,
  lecturerProfiles: INITIAL_LECTURER_PROFILES,
  lecturerMessages: INITIAL_LECTURER_MESSAGES,
  settings: INITIAL_SETTINGS,
  passwordsByEmail: DEFAULT_PASSWORDS,
};

const SchoolContext = createContext<SchoolContextValue | null>(null);
const emptySubscribe = () => () => {};

function nowTimestamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `2026-11-16 ${hh}:${mm}`;
}

function makeAudit(
  actor: AuthAccount | null,
  action: string,
  target: string,
  details: string
): AuditLogEntry {
  return {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: nowTimestamp(),
    actorName: actor?.name || 'System',
    actorRole: actor?.role || 'system',
    action,
    target,
    details,
    immutable: true,
  };
}

function enrollStudentInState(
  prev: PersistedState,
  course: Course,
  studentId: string,
  studentName: string,
  institutionalId: string
): PersistedState {
  const existingIds = prev.studentCourseIdsByStudent[studentId] || [];
  if (existingIds.includes(course.id)) return prev;

  const nextStudentCourseIdsByStudent = {
    ...prev.studentCourseIdsByStudent,
    [studentId]: [...existingIds, course.id],
  };

  const nextCourses = prev.courses.map((c) =>
    c.id === course.id ? { ...c, enrolled: Math.min(c.capacity, c.enrolled + 1) } : c
  );

  const existingDates = Array.from(
    new Set(prev.attendance.filter((a) => a.courseId === course.id).map((a) => a.date))
  );
  const targetDates = existingDates.length > 0 ? existingDates : ['2026-11-16'];

  const nextAttendance = [...prev.attendance];
  for (const dt of targetDates) {
    const alreadyInRoster = nextAttendance.some(
      (a) => a.courseId === course.id && a.studentId === studentId && a.date === dt
    );
    if (!alreadyInRoster) {
      nextAttendance.push({
        studentId,
        studentName,
        institutionalId,
        courseId: course.id,
        date: dt,
        status: 'Present',
      });
    }
  }

  const hasMarkRow = prev.courseMarks.some(
    (m) => m.courseId === course.id && m.studentId === studentId
  );
  const nextCourseMarks = hasMarkRow
    ? prev.courseMarks
    : [
        ...prev.courseMarks,
        {
          id: `mk-${course.id}-${studentId}-${Date.now()}`,
          courseId: course.id,
          courseCode: course.code,
          studentId,
          studentName,
          institutionalId,
          caScore: null,
          examScore: null,
          totalScore: null,
          letterGrade: null,
          gradePoints: null,
        },
      ];

  const hasGradeRow = prev.grades.some((g) => g.courseCode === course.code);
  const nextGrades = hasGradeRow
    ? prev.grades
    : [
        ...prev.grades,
        {
          id: `gr-${course.id}-${Date.now()}`,
          courseCode: course.code,
          courseTitle: course.title,
          credits: course.credits,
          term: course.term,
          midterm: 0,
          coursework: 0,
          finalExam: null,
          currentPercent: 100.0,
          letterGrade: 'A',
          gradePoints: 4.0,
        },
      ];

  const hasAssignment = prev.assignments.some(
    (a) => a.courseId === course.id && a.studentId === studentId
  );
  const nextAssignments = hasAssignment
    ? prev.assignments
    : [
        {
          id: `asg-${course.id}-${Date.now()}`,
          courseId: course.id,
          courseCode: course.code,
          courseTitle: course.title,
          studentId,
          studentName,
          title: `${course.code} Lab 1: Practical Architecture & Setup`,
          dueDate: 'Nov 28, 2026 · 23:59',
          weight: '15%',
          status: 'Due Soon' as const,
        },
        ...prev.assignments,
      ];

  return {
    ...prev,
    courses: nextCourses,
    studentCourseIdsByStudent: nextStudentCourseIdsByStudent,
    attendance: nextAttendance,
    courseMarks: nextCourseMarks,
    grades: nextGrades,
    assignments: nextAssignments,
  };
}

function unenrollStudentInState(
  prev: PersistedState,
  course: Course,
  studentId: string
): PersistedState {
  const existingIds = prev.studentCourseIdsByStudent[studentId] || [];
  if (!existingIds.includes(course.id)) return prev;

  return {
    ...prev,
    studentCourseIdsByStudent: {
      ...prev.studentCourseIdsByStudent,
      [studentId]: existingIds.filter((id) => id !== course.id),
    },
    courses: prev.courses.map((c) =>
      c.id === course.id ? { ...c, enrolled: Math.max(0, c.enrolled - 1) } : c
    ),
    attendance: prev.attendance.filter(
      (a) => !(a.courseId === course.id && a.studentId === studentId)
    ),
    courseMarks: prev.courseMarks.filter(
      (m) => !(m.courseId === course.id && m.studentId === studentId)
    ),
    grades: prev.grades.filter((g) => g.courseCode !== course.code),
  };
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const clientHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [sessionReady, setSessionReady] = useState(false);
  const isHydrated = clientHydrated && sessionReady;
  const [currentUser, setCurrentUser] = useState<AuthAccount | null>(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const savedState = localStorage.getItem(STORAGE_KEY_STATE);
        if (savedState) {
          const parsedState = JSON.parse(savedState) as Partial<PersistedState>;
          if (active) {
            setState((prev) => ({
              ...prev,
              ...parsedState,
              userAccounts: parsedState.userAccounts || ALL_ACCOUNTS,
              settings: { ...INITIAL_SETTINGS, ...(parsedState.settings || {}) },
              passwordsByEmail: { ...DEFAULT_PASSWORDS, ...(parsedState.passwordsByEmail || {}) },
              profiles: { ...INITIAL_PROFILES, ...(parsedState.profiles || {}) },
              lecturerProfiles: {
                ...INITIAL_LECTURER_PROFILES,
                ...(parsedState.lecturerProfiles || {}),
              },
              courseResultStatuses: {
                ...INITIAL_RESULT_STATUSES,
                ...(parsedState.courseResultStatuses || {}),
              },
            }));
          }
        }
      } catch {
        // Ignore corrupted local storage
      }

      try {
        const apiUser = mapApiAccount(await schoolApi.currentUser());
        const snapshot = await loadBackendSnapshot(apiUser);
        if (active) {
          setState((prev) => ({
            ...prev,
            ...snapshot,
            settings: { ...prev.settings, ...(snapshot.settings || {}) },
          }));
          setCurrentUser(apiUser);
        }
      } catch {
        // A missing or expired backend session leaves the user signed out.
      } finally {
        if (active) {
          try {
            sessionStorage.removeItem(STORAGE_KEY_USER);
            localStorage.removeItem(STORAGE_KEY_USER);
          } catch {
            // Ignore storage errors
          }
          setSessionReady(true);
        }
      }
    };
    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  const applyBackendSnapshot = (snapshot: BackendSnapshot) => {
    setState((prev) => ({
      ...prev,
      ...snapshot,
      settings: { ...prev.settings, ...(snapshot.settings || {}) },
    }));
  };

  const refreshBackendSnapshot = async (user: AuthAccount | null = currentUser) => {
    if (!user) throw new Error('Please sign in before using this feature.');
    applyBackendSnapshot(await loadBackendSnapshot(user));
  };

  const persistState = (updater: (prev: PersistedState) => PersistedState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const isCourseAssignedToCurrentLecturer = (courseId: string): boolean => {
    if (currentUser?.role !== 'lecturer') return true;
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return false;
    return course.lecturerId === currentUser.id || course.lecturerName === currentUser.name;
  };

  const activeStudentId =
    currentUser?.role === 'student' ? currentUser.id : 'stu-0419';
  const studentCourseIds =
    state.studentCourseIdsByStudent[activeStudentId] || INITIAL_STUDENT_COURSE_IDS;

  const mustChangePassword = Boolean(
    currentUser && state.forcePasswordResetByEmail[currentUser.email.toLowerCase()]
  );

  const login = async (email: string, password: string, expectedRole?: UserRole) => {
    try {
      const response = await schoolApi.login(email.trim().toLowerCase(), password, expectedRole);
      const account = mapApiAccount(response.user);
      const snapshot = await loadBackendSnapshot(account);
      setSessionExpiredNotice(false);
      setCurrentUser(account);
      applyBackendSnapshot(snapshot);
      persistState((prev) => ({
        ...prev,
        auditLogs: [
          makeAudit(account, 'USER_LOGIN', account.institutionalId, `Signed into ${account.role} portal.`),
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, role: account.role };
    } catch (error) {
      try {
        await schoolApi.logout();
      } catch {
        // A failed login leaves the local interface signed out.
      }
      return {
        ok: false,
        error: backendErrorMessage(error, 'Unable to sign in to the local backend.'),
      };
    }
  };

  const logout = async () => {
    if (currentUser) {
      const actor = currentUser;
      persistState((prev) => ({
        ...prev,
        auditLogs: [
          makeAudit(actor, 'USER_LOGOUT', actor.institutionalId, `Signed out of ${actor.role} portal.`),
          ...prev.auditLogs,
        ],
      }));
    }
    setCurrentUser(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY_USER);
      localStorage.removeItem(STORAGE_KEY_USER);
    } catch {
      // Ignore storage errors
    }
    try {
      await schoolApi.logout();
    } catch {
      // Keep the local interface signed out even if the backend is unavailable.
    }
  };

  const expireSession = () => {
    setSessionExpiredNotice(true);
    void logout();
  };

  const clearSessionExpiredNotice = () => {
    setSessionExpiredNotice(false);
  };

  const completeForcedPasswordChange = (newPassword: string, confirmPassword: string) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (newPassword !== confirmPassword) {
      return { ok: false, error: 'New password and confirmation do not match.' };
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return {
        ok: false,
        error: 'Password must be at least 8 characters and include both letters and numbers.',
      };
    }
    const emailKey = currentUser.email.toLowerCase();
    persistState((prev) => ({
      ...prev,
      passwordsByEmail: {
        ...prev.passwordsByEmail,
        [emailKey]: newPassword,
      },
      forcePasswordResetByEmail: {
        ...prev.forcePasswordResetByEmail,
        [emailKey]: false,
      },
      auditLogs: [
        makeAudit(
          currentUser,
          'FORCED_PASSWORD_CHANGED',
          currentUser.institutionalId,
          'Completed administrator-mandated password update.'
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const submitAssignment = (assignmentId: string, note: string) => {
    const nowLabel = 'Nov 16, 2026 · 17:45';
    persistState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              status: 'Submitted',
              submissionNote: note.trim() || 'Submitted coursework packet.',
              submittedAt: nowLabel,
            }
          : a
      ),
    }));
  };

  const registerCourse = async (courseId: string) => {
    if (currentUser?.role !== 'student') return { ok: false, error: 'Sign in as a student to register for a course.' };
    try {
      await schoolApi.studentEnroll(courseId);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not register for this course.') };
    }
  };
  const dropCourse = (courseId: string) => {
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return;
    persistState((prev) => unenrollStudentInState(prev, course, activeStudentId));
  };

  const requestCourseChange = (
    courseId: string,
    type: 'Add Course' | 'Drop Course',
    reason: string
  ) => {
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return;
    const req: EnrollmentRequest = {
      id: `req-${Date.now()}`,
      studentId: currentUser?.institutionalId || 'STU-2026-0419',
      studentName: currentUser?.name || 'Steve',
      courseCode: course.code,
      courseTitle: course.title,
      requestType: type,
      submittedDate: 'Nov 16, 2026',
      reason: reason.trim() || 'Schedule adjustment request for Semester 1.',
      status: 'Pending',
    };
    persistState((prev) => ({
      ...prev,
      enrollmentRequests: [req, ...prev.enrollmentRequests],
    }));
  };

  const gradeAssignment = (assignmentId: string, score: number, feedback: string) => {
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return {
        ok: false,
        error: 'Invalid assignment score: enter a mark between 0 and 100.',
      };
    }
    const clamped = Math.round(score);
    const { letter, points } = scoreToGrade(clamped);

    persistState((prev) => {
      const target = prev.assignments.find((a) => a.id === assignmentId);
      const nextAssignments = prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              status: 'Graded' as const,
              score: clamped,
              letterGrade: letter,
              feedback: feedback.trim() || 'Reviewed and graded.',
            }
          : a
      );

      let nextGrades = prev.grades;
      const nextNotifications = [...prev.notifications];
      if (target) {
        if (target.studentId === 'stu-0419') {
          nextGrades = prev.grades.map((g) => {
            if (g.courseCode !== target.courseCode) return g;
            const updatedCoursework =
              g.coursework === 0 ? clamped : Math.round((g.coursework + clamped) / 2);
            const updatedPercent =
              g.midterm === 0
                ? Number(updatedCoursework.toFixed(1))
                : Number((g.midterm * 0.45 + updatedCoursework * 0.55).toFixed(1));
            const computed = scoreToGrade(updatedPercent);
            return {
              ...g,
              coursework: updatedCoursework,
              currentPercent: updatedPercent,
              letterGrade: computed.letter,
              gradePoints: computed.points || points,
            };
          });
        }
        nextNotifications.unshift({
          id: `not-grd-${Date.now()}`,
          studentId: target.studentId,
          title: `Grade Published (${target.courseCode})`,
          message: `Your submission "${target.title}" was graded ${clamped}/100 (${letter}).`,
          category: 'Academic',
          date: 'Nov 16, 2026 · Just now',
          read: false,
        });
      }

      return {
        ...prev,
        assignments: nextAssignments,
        grades: nextGrades,
        notifications: nextNotifications,
        auditLogs: target
          ? [
              makeAudit(
                currentUser,
                'ASSIGNMENT_GRADED',
                `${target.studentName} (${target.courseCode})`,
                `Graded "${target.title}": ${clamped}/100 (${letter}).`
              ),
              ...prev.auditLogs,
            ]
          : prev.auditLogs,
      };
    });

    return { ok: true };
  };

  const setAttendanceStatus = (
    courseId: string,
    studentId: string,
    date: string,
    status: AttendanceStatus
  ) => {
    if (!isCourseAssignedToCurrentLecturer(courseId)) return;
    persistState((prev) => {
      const exists = prev.attendance.some(
        (entry) => entry.courseId === courseId && entry.studentId === studentId && entry.date === date
      );
      if (exists) {
        return {
          ...prev,
          attendance: prev.attendance.map((entry) =>
            entry.courseId === courseId && entry.studentId === studentId && entry.date === date
              ? { ...entry, status }
              : entry
          ),
        };
      }
      const student = prev.directory.find((d) => d.id === studentId);
      if (!student) return prev;
      return {
        ...prev,
        attendance: [
          ...prev.attendance,
          {
            studentId,
            studentName: student.name,
            institutionalId: student.institutionalId,
            courseId,
            date,
            status,
          },
        ],
      };
    });
  };

  const markAllPresent = (courseId: string, date: string) => {
    if (!isCourseAssignedToCurrentLecturer(courseId)) return;
    persistState((prev) => ({
      ...prev,
      attendance: prev.attendance.map((entry) =>
        entry.courseId === courseId && entry.date === date
          ? { ...entry, status: 'Present' }
          : entry
      ),
    }));
  };

  const submitCourseAttendance = async (
    courseId: string,
    date: string,
    entries: { studentId: string; status: AttendanceStatus | '' }[],
    mode: 'new' | 'update'
  ) => {
    if (currentUser?.role !== 'lecturer') return { ok: false, error: 'Sign in as a lecturer to record attendance.' };
    if (!date.trim() || entries.length === 0 || entries.some((entry) => !entry.status)) {
      return { ok: false, error: 'Select a date and mark every student before saving attendance.' };
    }
    try {
      await schoolApi.submitAttendance(
        courseId,
        date,
        mode === 'new' ? 'NEW' : 'UPDATE',
        entries.map((entry) => ({ studentId: entry.studentId, status: entry.status.toUpperCase() }))
      );
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not save attendance.') };
    }
  };
  const saveStudentMark = async (
    courseId: string,
    studentId: string,
    caRaw: string,
    examRaw: string
  ) => {
    if (currentUser?.role !== 'lecturer') return { ok: false, error: 'Sign in as a lecturer to enter marks.' };
    if (!caRaw.trim() || !examRaw.trim()) return { ok: false, error: 'Enter both coursework and exam marks.' };
    const caScore = Number(caRaw);
    const examScore = Number(examRaw);
    if (!Number.isFinite(caScore) || !Number.isFinite(examScore)) {
      return { ok: false, error: 'Enter valid numeric marks.' };
    }
    try {
      await schoolApi.saveMark(courseId, studentId, caScore, examScore);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Unable to save marks.') };
    }
  };
  const calculateCourseGrades = async (courseId: string) => {
    if (currentUser?.role !== 'lecturer') {
      return { ok: false, error: 'Sign in as a lecturer to view course grades.' };
    }
    const calculatedCount = state.courseMarks.filter(
      (mark) => mark.courseId === courseId && mark.caScore !== null && mark.examScore !== null
    ).length;
    try {
      // Grade totals are calculated by the backend when each mark is saved.
      await refreshBackendSnapshot(currentUser);
      return { ok: true, count: calculatedCount };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not refresh calculated grades.') };
    }
  };

  const submitCourseResults = async (courseId: string) => {
    if (currentUser?.role !== 'lecturer') return { ok: false, error: 'Sign in as a lecturer to submit results.' };
    try {
      await schoolApi.submitResults(courseId);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not submit examination results.') };
    }
  };
  const approveCourseResults = async (courseId: string) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to approve results.' };
    try {
      await schoolApi.approveResults(courseId);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not approve examination results.') };
    }
  };
  const uploadCourseMaterial = ({
    courseId,
    title,
    type,
    fileName,
    sizeBytes,
    contentPreview,
  }: {
    courseId: string;
    title: string;
    type: CourseMaterial['type'];
    fileName: string;
    sizeBytes: number;
    contentPreview: string;
  }) => {
    if (!courseId.trim()) {
      return { ok: false, error: 'Please select an assigned course before uploading material.' };
    }
    if (!isCourseAssignedToCurrentLecturer(courseId)) {
      return {
        ok: false,
        error: 'Access denied: you cannot upload materials for an unassigned course.',
      };
    }
    if (!title.trim() || !fileName.trim()) {
      return { ok: false, error: 'Material title and file selection are required.' };
    }

    const lower = fileName.trim().toLowerCase();
    const isSupported = SUPPORTED_MATERIAL_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!isSupported) {
      return {
        ok: false,
        error: `Unsupported file format. Accepted formats: ${SUPPORTED_MATERIAL_EXTENSIONS.join(', ')}.`,
      };
    }

    const maxBytes = (state.settings.maxUploadSizeMb || 10) * 1024 * 1024;
    if (sizeBytes > maxBytes) {
      return {
        ok: false,
        error: `File size exceeds the ${state.settings.maxUploadSizeMb || 10} MB maximum upload limit.`,
      };
    }

    const course = state.courses.find((c) => c.id === courseId);
    const sizeLabel =
      sizeBytes >= 1024 * 1024
        ? `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;

    const newMaterial: CourseMaterial = {
      id: `mat-${Date.now()}`,
      courseId,
      courseCode: course?.code || courseId.toUpperCase(),
      title: title.trim(),
      type,
      fileName: fileName.trim(),
      size: sizeLabel,
      uploadedAt: 'Nov 16, 2026',
      contentPreview:
        contentPreview.trim() ||
        `${course?.code || ''} ${title.trim()} — Group 10 Academy Learning Pack`,
    };

    persistState((prev) => ({
      ...prev,
      materials: [newMaterial, ...prev.materials],
    }));

    return { ok: true };
  };

  const deleteCourseMaterial = (materialId: string) => {
    const target = state.materials.find((m) => m.id === materialId);
    if (!target) return { ok: false, error: 'Course material not found.' };
    if (!isCourseAssignedToCurrentLecturer(target.courseId)) {
      return { ok: false, error: 'Access denied: cannot delete material from an unassigned course.' };
    }
    persistState((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== materialId),
    }));
    return { ok: true };
  };

  const createAssignment = ({
    courseId,
    title,
    dueDate,
    weight,
    description,
  }: {
    courseId: string;
    title: string;
    dueDate: string;
    weight: string;
    description: string;
  }) => {
    if (!courseId.trim()) {
      return { ok: false, error: 'Please select an assigned course.' };
    }
    if (!isCourseAssignedToCurrentLecturer(courseId)) {
      return {
        ok: false,
        error: 'Access denied: cannot publish assignments to an unassigned course.',
      };
    }
    if (!title.trim()) {
      return { ok: false, error: 'Validation error: assignment title is required.' };
    }
    if (!dueDate.trim()) {
      return { ok: false, error: 'Validation error: submission deadline is required.' };
    }

    const course = state.courses.find((c) => c.id === courseId);
    const enrolledStudentIds = Object.entries(state.studentCourseIdsByStudent)
      .filter(([, ids]) => ids.includes(courseId))
      .map(([stuId]) => stuId);

    const targetStudents =
      enrolledStudentIds.length > 0 ? enrolledStudentIds : ['stu-0419'];
    const now = Date.now();

    const newAssignments: Assignment[] = targetStudents.map((stuId, idx) => {
      const stu =
        state.directory.find((d) => d.id === stuId) ||
        STUDENT_ACCOUNTS.find((s) => s.id === stuId);
      return {
        id: `asg-${now}-${idx}`,
        courseId,
        courseCode: course?.code || courseId.toUpperCase(),
        courseTitle: course?.title || 'Course',
        studentId: stuId,
        studentName: stu?.name || 'Student',
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate.trim(),
        weight: weight.trim() || '15%',
        status: 'Due Soon',
      };
    });

    const notifs: NotificationItem[] = targetStudents.map((stuId) => ({
      id: `not-asg-${now}-${stuId}`,
      studentId: stuId,
      title: `New Assignment (${course?.code || courseId})`,
      message: `${title.trim()} · Due ${dueDate.trim()}.`,
      category: 'Academic',
      date: 'Nov 16, 2026 · Just now',
      read: false,
    }));

    persistState((prev) => ({
      ...prev,
      assignments: [...newAssignments, ...prev.assignments],
      notifications: [...notifs, ...prev.notifications],
    }));

    return { ok: true };
  };

  const updateAssignmentDetails = (
    assignmentId: string,
    updates: { title: string; dueDate: string; weight: string; description?: string }
  ) => {
    if (!updates.title.trim()) {
      return { ok: false, error: 'Assignment title cannot be empty.' };
    }
    const target = state.assignments.find((a) => a.id === assignmentId);
    if (!target) return { ok: false, error: 'Assignment not found.' };
    if (!isCourseAssignedToCurrentLecturer(target.courseId)) {
      return { ok: false, error: 'Access denied for unassigned course.' };
    }

    persistState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.courseId === target.courseId && a.title === target.title
          ? {
              ...a,
              title: updates.title.trim(),
              dueDate: updates.dueDate.trim() || a.dueDate,
              weight: updates.weight.trim() || a.weight,
              description: updates.description?.trim() ?? a.description,
            }
          : a
      ),
    }));

    return { ok: true };
  };

  const deleteAssignmentItem = (assignmentId: string) => {
    const target = state.assignments.find((a) => a.id === assignmentId);
    if (!target) return { ok: false, error: 'Assignment not found.' };
    if (!isCourseAssignedToCurrentLecturer(target.courseId)) {
      return { ok: false, error: 'Access denied for unassigned course.' };
    }

    persistState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter(
        (a) => !(a.courseId === target.courseId && a.title === target.title)
      ),
    }));

    return { ok: true };
  };

  const publishAnnouncement = (payload: Omit<Announcement, 'id' | 'date'>) => {
    if (!payload.title.trim() || !payload.body.trim()) {
      return {
        ok: false,
        error: 'Validation error: announcement headline and message details cannot be empty.',
      };
    }

    const now = Date.now();
    const newNotice: Announcement = {
      ...payload,
      title: payload.title.trim(),
      body: payload.body.trim(),
      id: `ann-${now}`,
      date: 'Nov 16, 2026',
    };
    const notifs: NotificationItem[] = STUDENT_ACCOUNTS.map((stu) => ({
      id: `not-ann-${now}-${stu.id}`,
      studentId: stu.id,
      title: `New Announcement: ${payload.title.trim()}`,
      message: payload.body.trim().slice(0, 120),
      category: 'Academic',
      date: 'Nov 16, 2026 · Just now',
      read: false,
    }));
    persistState((prev) => ({
      ...prev,
      announcements: [newNotice, ...prev.announcements],
      notifications: [...notifs, ...prev.notifications],
      auditLogs: [
        makeAudit(
          currentUser,
          'ANNOUNCEMENT_PUBLISHED',
          payload.audience,
          `Published announcement "${payload.title.trim()}".`
        ),
        ...prev.auditLogs,
      ],
    }));

    return { ok: true };
  };

  const updateAnnouncement = (
    id: string,
    updates: { title: string; body: string; audience: string; category: Announcement['category'] }
  ) => {
    if (!updates.title.trim() || !updates.body.trim()) {
      return { ok: false, error: 'Headline and bulletin copy cannot be empty.' };
    }
    const exists = state.announcements.some((a) => a.id === id);
    if (!exists) return { ok: false, error: 'Announcement not found.' };

    persistState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id
          ? {
              ...a,
              title: updates.title.trim(),
              body: updates.body.trim(),
              audience: updates.audience,
              category: updates.category,
            }
          : a
      ),
      auditLogs: [
        makeAudit(
          currentUser,
          'ANNOUNCEMENT_UPDATED',
          updates.audience,
          `Updated announcement "${updates.title.trim()}".`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const deleteAnnouncement = (id: string) => {
    const target = state.announcements.find((a) => a.id === id);
    if (!target) return { ok: false, error: 'Announcement not found.' };
    persistState((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== id),
      auditLogs: [
        makeAudit(
          currentUser,
          'ANNOUNCEMENT_DELETED',
          target.title,
          `Removed published announcement "${target.title}".`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const sendStudentMessage = ({
    courseId,
    subject,
    body,
  }: {
    courseId: string;
    subject: string;
    body: string;
  }) => {
    if (!subject.trim() || !body.trim()) {
      return { ok: false, error: 'Subject and message body are required.' };
    }
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return { ok: false, error: 'Course not found.' };

    const msg: LecturerMessage = {
      id: `msg-${Date.now()}`,
      courseId: course.id,
      courseCode: course.code,
      studentId: activeStudentId,
      studentName: currentUser?.name || 'Steve',
      lecturerId: course.lecturerId,
      lecturerName: course.lecturerName,
      subject: subject.trim(),
      body: body.trim(),
      sentAt: 'Nov 16, 2026 · Just now',
    };

    persistState((prev) => ({
      ...prev,
      lecturerMessages: [msg, ...prev.lecturerMessages],
    }));

    return { ok: true };
  };

  const replyToStudentMessage = (messageId: string, replyText: string) => {
    if (!replyText.trim()) {
      return { ok: false, error: 'Reply message cannot be empty.' };
    }
    const target = state.lecturerMessages.find((m) => m.id === messageId);
    if (!target) return { ok: false, error: 'Message not found.' };

    const notif: NotificationItem = {
      id: `not-msg-${Date.now()}`,
      studentId: target.studentId,
      title: `Lecturer Reply (${target.courseCode})`,
      message: `${currentUser?.name || target.lecturerName} replied to "${target.subject}".`,
      category: 'Academic',
      date: 'Nov 16, 2026 · Just now',
      read: false,
    };

    persistState((prev) => ({
      ...prev,
      lecturerMessages: prev.lecturerMessages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              replyText: replyText.trim(),
              repliedAt: 'Nov 16, 2026 · Just now',
            }
          : m
      ),
      notifications: [notif, ...prev.notifications],
    }));

    return { ok: true };
  };

  const addDirectoryMember = async (member: Omit<DirectoryMember, 'id'>) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to create accounts.' };
    const yearLevel = Number(member.yearOrTenure.replace(/\D/g, '')) || 1;
    try {
      await schoolApi.createUser({
        role: member.role.toUpperCase(),
        fullName: member.name.trim(),
        email: member.email.trim().toLowerCase(),
        department: member.department,
        titleOrProgram: member.programOrTitle,
        yearLevel: member.role === 'Student' ? yearLevel : undefined,
      });
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not create the account.') };
    }
  };
  const updateDirectoryMember = async (
    memberId: string,
    updates: { name: string; email: string; department: string; programOrTitle: string; yearOrTenure: string }
  ) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to update accounts.' };
    const target = state.directory.find((member) => member.id === memberId);
    if (!target) return { ok: false, error: 'Member record not found.' };
    if (updates.email.trim().toLowerCase() !== target.email.toLowerCase()) {
      return { ok: false, error: 'The local backend does not support changing an account email.' };
    }
    try {
      await schoolApi.updateUser(memberId, {
        fullName: updates.name.trim(),
        department: updates.department,
        titleOrProgram: updates.programOrTitle.trim(),
        yearLevel: target.role === 'Student' ? Number(updates.yearOrTenure.replace(/\D/g, '')) || 1 : undefined,
      });
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update the account.') };
    }
  };
  const updateMemberStatus = async (memberId: string, status: DirectoryMember['status']) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to change account status.' };
    if (status !== 'Active' && status !== 'Deactivated') {
      return { ok: false, error: 'The backend supports Active and Deactivated account statuses.' };
    }
    try {
      await schoolApi.updateUserStatus(memberId, status === 'Active' ? 'ACTIVE' : 'DEACTIVATED');
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update account status.') };
    }
  };
  const removeMember = (memberId: string) => {
    const target = state.directory.find((m) => m.id === memberId);
    if (!target) {
      return { ok: false, error: 'Member record not found.' };
    }
    persistState((prev) => ({
      ...prev,
      directory: prev.directory.filter((m) => m.id !== memberId),
      userAccounts: prev.userAccounts.filter((u) => u.id !== memberId),
      tuition: prev.tuition.filter((t) => t.studentId !== target.institutionalId),
      attendance: prev.attendance.filter((a) => a.studentId !== memberId),
      auditLogs: [
        makeAudit(
          currentUser,
          'ACCOUNT_DELETED',
          `${target.name} (${target.institutionalId})`,
          `Deleted ${target.role.toLowerCase()} record per institutional data retention policy.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const addCourse = async (course: Omit<Course, 'id' | 'enrolled'>) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to create courses.' };
    const yearFromLevel = Number(course.level?.match(/Year\s+(\d+)/i)?.[1]);
    let createdCourseId: string | undefined;
    try {
      const created = await schoolApi.createCourse({
        code: course.code.trim().toUpperCase(),
        title: course.title.trim(),
        department: course.department,
        term: course.term,
        schedule: course.schedule,
        room: course.room,
        description: course.description,
        credits: course.credits,
        capacity: course.capacity,
        minYear: course.minYear || yearFromLevel || undefined,
      });
      createdCourseId = created.id;
      if (course.lecturerId) await schoolApi.assignLecturer(created.id, course.lecturerId);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      if (createdCourseId) await refreshBackendSnapshot(currentUser).catch(() => undefined);
      return { ok: false, error: backendErrorMessage(error, 'Could not create the course.') };
    }
  };
  const updateCourseDetails = async (
    courseId: string,
    updates: { title: string; department: string; credits: number; schedule: string; room: string; capacity: number; level: string }
  ) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to update courses.' };
    const target = state.courses.find((course) => course.id === courseId);
    if (!target) return { ok: false, error: 'Course not found.' };
    const yearFromLevel = Number(updates.level.match(/Year\s+(\d+)/i)?.[1]);
    try {
      await schoolApi.updateCourse(courseId, {
        code: target.code,
        title: updates.title.trim(),
        department: updates.department,
        term: target.term,
        schedule: updates.schedule.trim(),
        room: updates.room.trim(),
        description: target.description,
        credits: updates.credits,
        capacity: updates.capacity,
        minYear: yearFromLevel || target.minYear,
      });
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update the course.') };
    }
  };
  const deleteCourse = (courseId: string) => {
    const target = state.courses.find((c) => c.id === courseId);
    if (!target) return { ok: false, error: 'Course not found.' };

    const hasActiveEnrollments =
      target.enrolled > 0 ||
      Object.values(state.studentCourseIdsByStudent).some((ids) => ids.includes(courseId));
    if (hasActiveEnrollments) {
      return {
        ok: false,
        error: `Deletion blocked: ${target.code} is associated with active student registrations.`,
      };
    }

    persistState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
      auditLogs: [
        makeAudit(
          currentUser,
          'COURSE_DELETED',
          target.code,
          `Deleted un-enrolled course ${target.code} (${target.title}).`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const assignLecturerToCourse = async (courseId: string, lecturerId: string) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to assign lecturers.' };
    try {
      await schoolApi.assignLecturer(courseId, lecturerId);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not assign the lecturer.') };
    }
  };
  const createDepartment = (payload: {
    code: string;
    name: string;
    headOfDepartment: string;
    building: string;
  }) => {
    if (!payload.name.trim() || !payload.code.trim()) {
      return { ok: false, error: 'Department code and name are required.' };
    }
    const duplicate = state.departments.some(
      (d) => d.name.toLowerCase() === payload.name.trim().toLowerCase()
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Duplicate department: "${payload.name.trim()}" already exists.`,
      };
    }
    const dept: DepartmentRecord = {
      id: `dept-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      name: payload.name.trim(),
      headOfDepartment: payload.headOfDepartment.trim() || 'TBD',
      building: payload.building.trim() || 'Main Academic Block',
    };
    persistState((prev) => ({
      ...prev,
      departments: [...prev.departments, dept],
      auditLogs: [
        makeAudit(
          currentUser,
          'DEPARTMENT_CREATED',
          dept.name,
          `Created department ${dept.code} · ${dept.name}.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const updateDepartment = (
    id: string,
    updates: { code: string; name: string; headOfDepartment: string; building: string }
  ) => {
    if (!updates.name.trim() || !updates.code.trim()) {
      return { ok: false, error: 'Department code and name are required.' };
    }
    const duplicate = state.departments.some(
      (d) => d.id !== id && d.name.toLowerCase() === updates.name.trim().toLowerCase()
    );
    if (duplicate) {
      return { ok: false, error: 'Another department already uses this name.' };
    }
    persistState((prev) => ({
      ...prev,
      departments: prev.departments.map((d) =>
        d.id === id
          ? {
              ...d,
              code: updates.code.trim().toUpperCase(),
              name: updates.name.trim(),
              headOfDepartment: updates.headOfDepartment.trim(),
              building: updates.building.trim(),
            }
          : d
      ),
      auditLogs: [
        makeAudit(
          currentUser,
          'DEPARTMENT_UPDATED',
          updates.name.trim(),
          `Updated department metadata for ${updates.code.trim().toUpperCase()}.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const createAcademicLevel = (payload: {
    code: string;
    label: string;
    minCredits: number;
  }) => {
    if (!payload.code.trim() || !payload.label.trim()) {
      return { ok: false, error: 'Level code and label are required.' };
    }
    if (
      state.academicLevels.some(
        (l) => l.code.toLowerCase() === payload.code.trim().toLowerCase()
      )
    ) {
      return { ok: false, error: `Academic level ${payload.code} already exists.` };
    }
    const lvl: AcademicLevelRecord = {
      id: `lvl-${Date.now()}`,
      code: payload.code.trim(),
      label: payload.label.trim(),
      minCredits: Math.max(0, payload.minCredits || 0),
    };
    persistState((prev) => ({
      ...prev,
      academicLevels: [...prev.academicLevels, lvl],
      auditLogs: [
        makeAudit(
          currentUser,
          'LEVEL_CREATED',
          lvl.label,
          `Added academic level ${lvl.code} (${lvl.label}).`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const createAcademicSession = (payload: {
    name: string;
    semester: AcademicSessionRecord['semester'];
    startDate: string;
    endDate: string;
  }) => {
    if (!payload.name.trim() || !payload.startDate || !payload.endDate) {
      return { ok: false, error: 'Session name, start date, and end date are required.' };
    }
    if (payload.endDate <= payload.startDate) {
      return { ok: false, error: 'End date must be after start date.' };
    }
    const ses: AcademicSessionRecord = {
      id: `ses-${Date.now()}`,
      name: payload.name.trim(),
      semester: payload.semester,
      startDate: payload.startDate,
      endDate: payload.endDate,
      isActive: false,
    };
    persistState((prev) => ({
      ...prev,
      academicSessions: [ses, ...prev.academicSessions],
      auditLogs: [
        makeAudit(
          currentUser,
          'SESSION_CREATED',
          ses.name,
          `Created ${ses.semester} session (${ses.startDate} to ${ses.endDate}).`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const updateAcademicSessionDates = (
    id: string,
    updates: { startDate: string; endDate: string }
  ) => {
    if (!updates.startDate || !updates.endDate || updates.endDate <= updates.startDate) {
      return { ok: false, error: 'Provide valid start and end dates.' };
    }
    const target = state.academicSessions.find((s) => s.id === id);
    persistState((prev) => ({
      ...prev,
      academicSessions: prev.academicSessions.map((s) =>
        s.id === id ? { ...s, startDate: updates.startDate, endDate: updates.endDate } : s
      ),
      auditLogs: [
        makeAudit(
          currentUser,
          'SESSION_DATES_UPDATED',
          target?.name || id,
          `Updated dates to ${updates.startDate} – ${updates.endDate}.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const setActiveAcademicSession = (id: string) => {
    const target = state.academicSessions.find((s) => s.id === id);
    persistState((prev) => ({
      ...prev,
      academicSessions: prev.academicSessions.map((s) => ({
        ...s,
        isActive: s.id === id,
      })),
      auditLogs: [
        makeAudit(
          currentUser,
          'ACTIVE_SESSION_CHANGED',
          target?.name || id,
          `Set ${target?.name || id} as active institutional academic session.`
        ),
        ...prev.auditLogs,
      ],
    }));
  };

  const createUserAccount = async (payload: { name: string; email: string; role: string; department: string; titleOrProgram: string }) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to create user accounts.' };
    const allowedRoles: UserRole[] = ['student', 'lecturer', 'admin'];
    if (!allowedRoles.includes(payload.role as UserRole)) return { ok: false, error: `Unsupported account role: ${payload.role}.` };
    try {
      await schoolApi.createUser({
        role: payload.role.toUpperCase(),
        fullName: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        department: payload.department,
        titleOrProgram: payload.titleOrProgram.trim() || payload.role.toUpperCase(),
        yearLevel: payload.role === 'student' ? 1 : undefined,
      });
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not create the user account.') };
    }
  };
  const assignUserRole = (accountId: string, role: string) => {
    const allowedRoles: UserRole[] = ['student', 'lecturer', 'admin'];
    if (!allowedRoles.includes(role as UserRole)) {
      return {
        ok: false,
        error: `Rejected: "${role}" is not a valid institutional role.`,
      };
    }
    const target = state.userAccounts.find((u) => u.id === accountId);
    if (!target) return { ok: false, error: 'User account not found.' };

    const validRole = role as UserRole;
    persistState((prev) => ({
      ...prev,
      userAccounts: prev.userAccounts.map((u) =>
        u.id === accountId ? { ...u, role: validRole, avatarKey: validRole } : u
      ),
      auditLogs: [
        makeAudit(
          currentUser,
          'ROLE_ASSIGNED',
          target.email,
          `Assigned role "${validRole}" to ${target.name}.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const setAccountStatus = async (accountId: string, status: 'Active' | 'Deactivated') => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to change account status.' };
    try {
      await schoolApi.updateUserStatus(accountId, status === 'Active' ? 'ACTIVE' : 'DEACTIVATED');
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update account status.') };
    }
  };
  const initiateUserPasswordReset = (identifier: string) => {
    const q = identifier.trim().toLowerCase();
    const target = state.userAccounts.find(
      (u) => u.email.toLowerCase() === q || u.institutionalId.toLowerCase() === q
    );
    if (!target) {
      return { ok: false, error: `User not found: no account matches "${identifier}".` };
    }
    const tempPass = 'TempPass2026!';
    persistState((prev) => ({
      ...prev,
      passwordsByEmail: {
        ...prev.passwordsByEmail,
        [target.email.toLowerCase()]: tempPass,
      },
      notifications:
        target.role === 'student'
          ? [
              {
                id: `not-pwd-${Date.now()}`,
                studentId: target.id,
                title: 'Password Reset Initiated',
                message:
                  'An administrator initiated a password reset for your account. Temporary password: TempPass2026!',
                category: 'System',
                date: 'Nov 16, 2026 · Just now',
                read: false,
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      auditLogs: [
        makeAudit(
          currentUser,
          'PASSWORD_RESET_INITIATED',
          target.email,
          `Reset password and dispatched notification to ${target.name} (temp: ${tempPass}).`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const requirePasswordChangeNextLogin = (identifier: string) => {
    const q = identifier.trim().toLowerCase();
    const target = state.userAccounts.find(
      (u) => u.email.toLowerCase() === q || u.institutionalId.toLowerCase() === q
    );
    if (!target) {
      return { ok: false, error: `User not found: no account matches "${identifier}".` };
    }
    persistState((prev) => ({
      ...prev,
      forcePasswordResetByEmail: {
        ...prev.forcePasswordResetByEmail,
        [target.email.toLowerCase()]: true,
      },
      auditLogs: [
        makeAudit(
          currentUser,
          'FORCE_PASSWORD_CHANGE_SET',
          target.email,
          `Required ${target.name} to change password at next sign-in.`
        ),
        ...prev.auditLogs,
      ],
    }));
    return { ok: true };
  };

  const resolveEnrollmentRequest = (requestId: string, decision: 'Approved' | 'Declined') => {
    persistState((prev) => {
      const target = prev.enrollmentRequests.find((r) => r.id === requestId);
      let nextState = prev;

      if (target && decision === 'Approved') {
        const matchedAccount = prev.userAccounts.find(
          (a) => a.institutionalId === target.studentId
        );
        const targetStudentId = matchedAccount?.id || 'stu-0419';
        const matchedCourse = prev.courses.find((c) => c.code === target.courseCode);
        if (matchedCourse) {
          if (target.requestType === 'Add Course') {
            nextState = enrollStudentInState(
              prev,
              matchedCourse,
              targetStudentId,
              target.studentName,
              target.studentId
            );
          } else if (target.requestType === 'Drop Course') {
            nextState = unenrollStudentInState(prev, matchedCourse, targetStudentId);
          }
        }
      }

      return {
        ...nextState,
        enrollmentRequests: nextState.enrollmentRequests.map((r) =>
          r.id === requestId ? { ...r, status: decision } : r
        ),
      };
    });
  };

  const markTuitionPaid = (tuitionId: string) => {
    persistState((prev) => ({
      ...prev,
      tuition: prev.tuition.map((t) =>
        t.id === tuitionId ? { ...t, amountPaid: t.amountDue, status: 'Paid' } : t
      ),
    }));
  };

  const updateStudentProfile = async (
    studentId: string,
    updates: { fullName: string; phone: string; address: string; emergencyContact: string }
  ) => {
    if (currentUser?.role !== 'student' || currentUser.id !== studentId) {
      return { ok: false, error: 'You can update only your own student profile.' };
    }
    try {
      await schoolApi.studentProfileUpdate(updates);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Unable to update your profile.') };
    }
  };
  const updateLecturerProfile = (
    lecturerId: string,
    updates: {
      fullName: string;
      phone: string;
      officeLocation: string;
      specialization: string;
    }
  ) => {
    if (!updates.fullName.trim() || !updates.phone.trim() || !updates.officeLocation.trim()) {
      return {
        ok: false,
        error: 'Full Name, Phone Number, and Office Location are required.',
      };
    }

    const digitsOnly = updates.phone.replace(/[\s+\-()]/g, '');
    if (!/^\d{9,15}$/.test(digitsOnly)) {
      return {
        ok: false,
        error: 'Enter a valid phone number (9 to 15 digits, e.g. +237 678 214 509).',
      };
    }

    persistState((prev) => {
      const existing = prev.lecturerProfiles[lecturerId] || {
        lecturerId,
        staffId: currentUser?.institutionalId || 'FAC-1084',
        fullName: updates.fullName.trim(),
        email: currentUser?.email || 'j.vance@group10academy.edu',
        phone: updates.phone.trim(),
        officeLocation: updates.officeLocation.trim(),
        department: currentUser?.department || 'Computer Science',
        academicRank: currentUser?.titleOrProgram || 'Associate Professor',
        specialization: updates.specialization.trim(),
      };

      return {
        ...prev,
        lecturerProfiles: {
          ...prev.lecturerProfiles,
          [lecturerId]: {
            ...existing,
            fullName: updates.fullName.trim(),
            phone: updates.phone.trim(),
            officeLocation: updates.officeLocation.trim(),
            specialization: updates.specialization.trim(),
          },
        },
        directory: prev.directory.map((m) =>
          m.id === lecturerId ? { ...m, name: updates.fullName.trim() } : m
        ),
      };
    });

    return { ok: true };
  };

  const changePassword = (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!currentUser) return { ok: false, error: 'You must be signed in to change your password.' };
    const emailKey = currentUser.email.toLowerCase();
    const actualCurrent = state.passwordsByEmail[emailKey] ?? currentUser.password;

    if (currentPassword !== actualCurrent) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, error: 'New password and confirmation do not match.' };
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return {
        ok: false,
        error:
          'Password security requirement: at least 8 characters including both letters and numbers.',
      };
    }

    persistState((prev) => ({
      ...prev,
      passwordsByEmail: {
        ...prev.passwordsByEmail,
        [emailKey]: newPassword,
      },
      forcePasswordResetByEmail: {
        ...prev.forcePasswordResetByEmail,
        [emailKey]: false,
      },
    }));

    return { ok: true };
  };

  const processFeePayment = ({
    amount,
    method,
    reference,
    outcome,
  }: {
    amount: number;
    method: PaymentTransaction['method'];
    reference: string;
    outcome: 'confirm' | 'fail' | 'cancel';
  }) => {
    const instId = currentUser?.institutionalId || 'STU-2026-0419';
    const studentName = currentUser?.name || 'Steve';
    const tuitionRecord = state.tuition.find((t) => t.studentId === instId);
    const outstanding = tuitionRecord
      ? Math.max(0, tuitionRecord.amountDue - tuitionRecord.amountPaid)
      : 0;

    if (outcome === 'cancel') {
      const tx: PaymentTransaction = {
        id: `pay-${Date.now()}`,
        receiptNo: 'CANCELLED',
        studentId: instId,
        studentName,
        amount,
        method,
        reference: reference || 'Cancelled by student',
        date: 'Nov 16, 2026',
        status: 'Cancelled',
      };
      persistState((prev) => ({
        ...prev,
        payments: [tx, ...prev.payments],
      }));
      return {
        ok: false,
        error: 'Transaction cancelled. Your outstanding balance remains unchanged.',
        transaction: tx,
      };
    }

    if (outcome === 'fail') {
      const tx: PaymentTransaction = {
        id: `pay-${Date.now()}`,
        receiptNo: 'FAILED',
        studentId: instId,
        studentName,
        amount,
        method,
        reference: reference || 'Gateway declined',
        date: 'Nov 16, 2026',
        status: 'Failed',
      };
      persistState((prev) => ({
        ...prev,
        payments: [tx, ...prev.payments],
      }));
      return {
        ok: false,
        error: 'Payment gateway declined the transaction. Your balance was not modified.',
        transaction: tx,
      };
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, error: 'Enter a valid payment amount in FCFA.' };
    }
    if (amount > outstanding) {
      return {
        ok: false,
        error: `Amount exceeds your remaining balance of ${outstanding.toLocaleString()} FCFA.`,
      };
    }

    const receiptNo = `G10-RCT-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const tx: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      receiptNo,
      studentId: instId,
      studentName,
      amount,
      method,
      reference: reference.trim() || `${method.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`,
      date: 'Nov 16, 2026',
      status: 'Confirmed',
    };

    const notice: NotificationItem = {
      id: `not-pay-${Date.now()}`,
      studentId: activeStudentId,
      title: `Fee Payment Confirmed (${receiptNo})`,
      message: `Received ${amount.toLocaleString()} FCFA via ${method}.`,
      category: 'Finance',
      date: 'Nov 16, 2026 · Just now',
      read: false,
    };

    persistState((prev) => ({
      ...prev,
      tuition: prev.tuition.map((t) => {
        if (t.studentId !== instId) return t;
        const nextPaid = Math.min(t.amountDue, t.amountPaid + amount);
        return {
          ...t,
          amountPaid: nextPaid,
          status: nextPaid >= t.amountDue ? 'Paid' : t.status,
        };
      }),
      payments: [tx, ...prev.payments],
      notifications: [notice, ...prev.notifications],
    }));

    return { ok: true, transaction: tx };
  };

  const markNotificationRead = (notificationId: string) => {
    persistState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    persistState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const requestTranscript = ({
    deliveryMethod,
    recipient,
    purpose,
  }: {
    deliveryMethod: TranscriptRequest['deliveryMethod'];
    recipient: string;
    purpose: string;
  }) => {
    if (!recipient.trim() || !purpose.trim()) {
      return {
        ok: false,
        error: 'Recipient organization and purpose of request are required.',
      };
    }

    const req: TranscriptRequest = {
      id: `trn-${Date.now()}`,
      studentId: currentUser?.institutionalId || 'STU-2026-0419',
      studentName: currentUser?.name || 'Steve',
      deliveryMethod,
      recipient: recipient.trim(),
      purpose: purpose.trim(),
      submittedDate: 'Nov 16, 2026',
      status: 'Submitted',
    };

    persistState((prev) => ({
      ...prev,
      transcriptRequests: [req, ...prev.transcriptRequests],
    }));

    return { ok: true };
  };

  const resolveTranscriptRequest = (requestId: string, status: TranscriptRequest['status']) => {
    persistState((prev) => ({
      ...prev,
      transcriptRequests: prev.transcriptRequests.map((r) =>
        r.id === requestId ? { ...r, status } : r
      ),
    }));
  };

  const toggleAcademicSetting = async (key: 'registrationOpen' | 'examTimetablePublished' | 'resultsPublished') => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to change academic settings.' };
    const nextSettings = {
      registrationOpen: state.settings.registrationOpen,
      examTimetablePublished: state.settings.examTimetablePublished,
      resultsPublished: state.settings.resultsPublished,
      [key]: !state.settings[key],
    };
    try {
      const savedSettings = await schoolApi.updateSettings(nextSettings);
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...savedSettings } }));
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update academic settings.') };
    }
  };
  const updateSystemSettings = (updates: {
    maxCourseLoadCredits: number;
    maxUploadSizeMb: number;
    passMarkPercent: number;
    defaultTuitionFcfa: number;
    academicEmailDomain: string;
  }) => {
    if (
      !Number.isFinite(updates.maxCourseLoadCredits) ||
      updates.maxCourseLoadCredits < 3 ||
      updates.maxCourseLoadCredits > 40
    ) {
      return {
        ok: false,
        error: 'Validation error: Maximum Course Load must be between 3 and 40 credits.',
      };
    }
    if (
      !Number.isFinite(updates.maxUploadSizeMb) ||
      updates.maxUploadSizeMb < 1 ||
      updates.maxUploadSizeMb > 100
    ) {
      return {
        ok: false,
        error: 'Validation error: Max Material Upload Size must be between 1 and 100 MB.',
      };
    }
    if (
      !Number.isFinite(updates.passMarkPercent) ||
      updates.passMarkPercent < 0 ||
      updates.passMarkPercent > 100
    ) {
      return {
        ok: false,
        error: 'Validation error: Pass Mark Threshold must be between 0% and 100%.',
      };
    }
    if (!Number.isFinite(updates.defaultTuitionFcfa) || updates.defaultTuitionFcfa <= 0) {
      return {
        ok: false,
        error: 'Validation error: Default Tuition Fee must be greater than 0 FCFA.',
      };
    }
    if (!updates.academicEmailDomain.trim() || !updates.academicEmailDomain.includes('.')) {
      return {
        ok: false,
        error: 'Validation error: Enter a valid institutional email domain (e.g. group10academy.edu).',
      };
    }

    persistState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...updates,
        academicEmailDomain: updates.academicEmailDomain.trim().toLowerCase(),
      },
      auditLogs: [
        makeAudit(
          currentUser,
          'SYSTEM_SETTINGS_UPDATED',
          'Academic & System Policies',
          `Max Credits=${updates.maxCourseLoadCredits}, Max Upload=${updates.maxUploadSizeMb}MB, Pass=${updates.passMarkPercent}%, Tuition=${updates.defaultTuitionFcfa.toLocaleString()} FCFA.`
        ),
        ...prev.auditLogs,
      ],
    }));

    return { ok: true };
  };

  const updateExamSlot = async (examId: string, updates: { date: string; time: string; venue: string }) => {
    if (currentUser?.role !== 'admin') return { ok: false, error: 'Sign in as an administrator to update the exam timetable.' };
    const target = state.exams.find((exam) => exam.id === examId);
    if (!target) return { ok: false, error: 'Exam slot not found.' };
    try {
      await schoolApi.setExam(target.courseId, updates);
      await refreshBackendSnapshot(currentUser);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: backendErrorMessage(error, 'Could not update the exam slot.') };
    }
  };
  const resetDemoData = () => {
    setState(DEFAULT_STATE);
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(DEFAULT_STATE));
    } catch {
      // Ignore
    }
  };

  return (
    <SchoolContext.Provider
      value={{
        isHydrated,
        currentUser,
        sessionExpiredNotice,
        mustChangePassword,
        clearSessionExpiredNotice,
        login,
        logout,
        expireSession,
        completeForcedPasswordChange,
        userAccounts: state.userAccounts,
        forcePasswordResetByEmail: state.forcePasswordResetByEmail,
        courses: state.courses,
        studentCourseIds,
        studentCourseIdsByStudent: state.studentCourseIdsByStudent,
        assignments: state.assignments,
        grades: state.grades,
        attendance: state.attendance,
        submittedAttendanceSessions: state.submittedAttendanceSessions,
        courseMarks: state.courseMarks,
        courseResultStatuses: state.courseResultStatuses,
        directory: state.directory,
        departments: state.departments,
        academicLevels: state.academicLevels,
        academicSessions: state.academicSessions,
        auditLogs: state.auditLogs,
        tuition: state.tuition,
        payments: state.payments,
        enrollmentRequests: state.enrollmentRequests,
        transcriptRequests: state.transcriptRequests,
        announcements: state.announcements,
        notifications: state.notifications,
        exams: state.exams,
        materials: state.materials,
        profiles: state.profiles,
        lecturerProfiles: state.lecturerProfiles,
        lecturerMessages: state.lecturerMessages,
        settings: state.settings,
        submitAssignment,
        registerCourse,
        dropCourse,
        requestCourseChange,
        gradeAssignment,
        setAttendanceStatus,
        markAllPresent,
        submitCourseAttendance,
        saveStudentMark,
        calculateCourseGrades,
        submitCourseResults,
        approveCourseResults,
        uploadCourseMaterial,
        deleteCourseMaterial,
        createAssignment,
        updateAssignmentDetails,
        deleteAssignmentItem,
        publishAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        sendStudentMessage,
        replyToStudentMessage,
        addDirectoryMember,
        updateDirectoryMember,
        updateMemberStatus,
        removeMember,
        addCourse,
        updateCourseDetails,
        deleteCourse,
        assignLecturerToCourse,
        createDepartment,
        updateDepartment,
        createAcademicLevel,
        createAcademicSession,
        updateAcademicSessionDates,
        setActiveAcademicSession,
        createUserAccount,
        assignUserRole,
        setAccountStatus,
        initiateUserPasswordReset,
        requirePasswordChangeNextLogin,
        resolveEnrollmentRequest,
        markTuitionPaid,
        updateStudentProfile,
        updateLecturerProfile,
        changePassword,
        processFeePayment,
        markNotificationRead,
        markAllNotificationsRead,
        requestTranscript,
        resolveTranscriptRequest,
        toggleAcademicSetting,
        updateSystemSettings,
        updateExamSlot,
        resetDemoData,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
}

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) {
    throw new Error('useSchool must be used within a SchoolProvider');
  }
  return ctx;
}
