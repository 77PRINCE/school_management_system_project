'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Download,
  Edit3,
  FileBarChart2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Megaphone,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  UserCog,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { PortalShell, NavItem } from './PortalShell';
import { StatusBadge } from './StatusBadge';
import { useSchool } from '@/lib/school-store';
import { Announcement, AuditLogEntry, Course, DirectoryMember } from '@/lib/school-types';

type AdminTab =
  | 'overview'
  | 'directory'
  | 'users'
  | 'academics'
  | 'courses'
  | 'tuition'
  | 'broadcasts'
  | 'reports'
  | 'settings';

export function AdminPortal() {
  const {
    currentUser,
    courses,
    studentCourseIdsByStudent,
    directory,
    userAccounts,
    forcePasswordResetByEmail,
    departments,
    academicLevels,
    academicSessions,
    auditLogs,
    tuition,
    enrollmentRequests,
    transcriptRequests,
    exams,
    announcements,
    settings,
    courseResultStatuses,
    expireSession,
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
    resolveTranscriptRequest,
    toggleAcademicSetting,
    updateSystemSettings,
    updateExamSlot,
    approveCourseResults,
    markTuitionPaid,
    publishAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Directory filters & registration / edit / confirm modals
  const [directoryFilter, setDirectoryFilter] = useState<'All' | 'Student' | 'Lecturer'>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [levelFilter, setLevelFilter] = useState<string>('All');
  const [directorySearch, setDirectorySearch] = useState('');

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberRole, setMemberRole] = useState<'Student' | 'Lecturer'>('Student');
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberDept, setMemberDept] = useState('Computer Science');
  const [memberProgram, setMemberProgram] = useState('B.Sc. Computer Science');
  const [memberLevelOrTenure, setMemberLevelOrTenure] = useState('Year 1');
  const [memberFormError, setMemberFormError] = useState<string | null>(null);

  const [editingMember, setEditingMember] = useState<DirectoryMember | null>(null);
  const [editMemberName, setEditMemberName] = useState('');
  const [editMemberEmail, setEditMemberEmail] = useState('');
  const [editMemberDept, setEditMemberDept] = useState('Computer Science');
  const [editMemberProgram, setEditMemberProgram] = useState('');
  const [editMemberYear, setEditMemberYear] = useState('');
  const [editMemberError, setEditMemberError] = useState<string | null>(null);

  const [lookupIdInput, setLookupIdInput] = useState('');
  const [lookupIdError, setLookupIdError] = useState<string | null>(null);

  const [confirmDeactivateMember, setConfirmDeactivateMember] = useState<DirectoryMember | null>(null);
  const [confirmDeleteMember, setConfirmDeleteMember] = useState<DirectoryMember | null>(null);

  // User Accounts & Passwords tab
  const [newAcctName, setNewAcctName] = useState('');
  const [newAcctEmail, setNewAcctEmail] = useState('');
  const [newAcctRole, setNewAcctRole] = useState('student');
  const [newAcctDept, setNewAcctDept] = useState('Computer Science');
  const [newAcctTitle, setNewAcctTitle] = useState('');
  const [newAcctError, setNewAcctError] = useState<string | null>(null);
  const [pwdIdentifier, setPwdIdentifier] = useState('');
  const [pwdActionError, setPwdActionError] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  // Academics: Departments, Levels, Sessions
  const [deptCode, setDeptCode] = useState('');
  const [deptName, setDeptName] = useState('');
  const [deptHod, setDeptHod] = useState('');
  const [deptBuilding, setDeptBuilding] = useState('');
  const [deptError, setDeptError] = useState<string | null>(null);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editDeptCode, setEditDeptCode] = useState('');
  const [editDeptName, setEditDeptName] = useState('');
  const [editDeptHod, setEditDeptHod] = useState('');
  const [editDeptBuilding, setEditDeptBuilding] = useState('');

  const [levelCode, setLevelCode] = useState('');
  const [levelLabel, setLevelLabel] = useState('');
  const [levelMinCredits, setLevelMinCredits] = useState('0');
  const [levelError, setLevelError] = useState<string | null>(null);

  const [sessionName, setSessionName] = useState('');
  const [sessionSemester, setSessionSemester] = useState<'Semester 1' | 'Semester 2'>('Semester 1');
  const [sessionStart, setSessionStart] = useState('');
  const [sessionEnd, setSessionEnd] = useState('');
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editSesStart, setEditSesStart] = useState('');
  const [editSesEnd, setEditSesEnd] = useState('');

  // Courses, Assignments & Exams
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDept, setCourseDept] = useState('Computer Science');
  const [courseCredits, setCourseCredits] = useState('4');
  const [courseLecturer, setCourseLecturer] = useState('Dr. Julian Vance');
  const [courseSchedule, setCourseSchedule] = useState('Mon / Wed · 15:30–17:00');
  const [courseRoom, setCourseRoom] = useState('ICT Lab 204');
  const [courseCapacity, setCourseCapacity] = useState('40');
  const [courseLevel, setCourseLevel] = useState('300 Level · Year 3');
  const [courseError, setCourseError] = useState<string | null>(null);

  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editCourseTitle, setEditCourseTitle] = useState('');
  const [editCourseDept, setEditCourseDept] = useState('Computer Science');
  const [editCourseCredits, setEditCourseCredits] = useState('3');
  const [editCourseSchedule, setEditCourseSchedule] = useState('');
  const [editCourseRoom, setEditCourseRoom] = useState('');
  const [editCourseCapacity, setEditCourseCapacity] = useState('35');
  const [editCourseLevel, setEditCourseLevel] = useState('300 Level · Year 3');
  const [editCourseError, setEditCourseError] = useState<string | null>(null);

  const [confirmDeleteCourse, setConfirmDeleteCourse] = useState<Course | null>(null);
  const [deleteCourseError, setDeleteCourseError] = useState<string | null>(null);

  const [assignCourseId, setAssignCourseId] = useState('cs-301');
  const [assignLecturerId, setAssignLecturerId] = useState('fac-1084');
  const [assignError, setAssignError] = useState<string | null>(null);

  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examDate, setExamDate] = useState('');
  const [examTime, setExamTime] = useState('');
  const [examVenue, setExamVenue] = useState('');

  // Tuition
  const [tuitionFilter, setTuitionFilter] = useState<'All' | 'Paid' | 'Pending' | 'Overdue'>('All');

  // Announcements
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastAudience, setBroadcastAudience] = useState('All Campus');
  const [broadcastCategory, setBroadcastCategory] = useState<'Academic' | 'Deadline' | 'Campus'>('Campus');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastError, setBroadcastError] = useState<string | null>(null);
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [editAnnTitle, setEditAnnTitle] = useState('');
  const [editAnnBody, setEditAnnBody] = useState('');
  const [editAnnAudience, setEditAnnAudience] = useState('All Campus');
  const [editAnnCategory, setEditAnnCategory] = useState<'Academic' | 'Deadline' | 'Campus'>('Campus');
  const [confirmDeleteAnn, setConfirmDeleteAnn] = useState<Announcement | null>(null);

  // Reports
  const activeSession = useMemo(
    () => academicSessions.find((s) => s.isActive)?.name || 'Semester 1',
    [academicSessions]
  );
  const [reportSession, setReportSession] = useState<string>('Semester 1');
  const [reportType, setReportType] = useState<'students' | 'lecturers' | 'departments'>('students');

  // Settings & Audit Logs
  const [maxCreditsInput, setMaxCreditsInput] = useState(String(settings.maxCourseLoadCredits));
  const [maxUploadInput, setMaxUploadInput] = useState(String(settings.maxUploadSizeMb));
  const [passMarkInput, setPassMarkInput] = useState(String(settings.passMarkPercent));
  const [defaultTuitionInput, setDefaultTuitionInput] = useState(String(settings.defaultTuitionFcfa));
  const [domainInput, setDomainInput] = useState(settings.academicEmailDomain);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const [auditUserFilter, setAuditUserFilter] = useState('');
  const [auditRoleFilter, setAuditRoleFilter] = useState<'all' | 'admin' | 'lecturer' | 'student'>('all');
  const [selectedAudit, setSelectedAudit] = useState<AuditLogEntry | null>(null);
  const [auditTamperAlert, setAuditTamperAlert] = useState<string | null>(null);

  const clearFeedback = () => {
    setStatusMessage(null);
    setErrorBanner(null);
  };

  const activeLecturers = useMemo(
    () => directory.filter((m) => m.role === 'Lecturer' && m.status !== 'Deactivated'),
    [directory]
  );
  const studentCount = useMemo(
    () => directory.filter((m) => m.role === 'Student' && m.status === 'Active').length,
    [directory]
  );
  const lecturerCount = useMemo(
    () => directory.filter((m) => m.role === 'Lecturer' && m.status === 'Active').length,
    [directory]
  );
  const pendingRequests = useMemo(
    () => enrollmentRequests.filter((r) => r.status === 'Pending'),
    [enrollmentRequests]
  );

  const feeCollectionRate = useMemo(() => {
    const due = tuition.reduce((sum, t) => sum + t.amountDue, 0);
    const paid = tuition.reduce((sum, t) => sum + t.amountPaid, 0);
    return due > 0 ? `${((paid / due) * 100).toFixed(1)}%` : '100.0%';
  }, [tuition]);

  const departmentStats = useMemo(() => {
    const map = new Map<string, { enrolled: number; capacity: number; sections: number }>();
    departments.forEach((d) => {
      map.set(d.name, { enrolled: 0, capacity: 0, sections: 0 });
    });
    courses.forEach((c) => {
      const curr = map.get(c.department) || { enrolled: 0, capacity: 0, sections: 0 };
      map.set(c.department, {
        enrolled: curr.enrolled + c.enrolled,
        capacity: curr.capacity + c.capacity,
        sections: curr.sections + 1,
      });
    });
    return Array.from(map.entries()).map(([dept, stats]) => ({
      dept,
      ...stats,
      pct: stats.capacity > 0 ? Math.round((stats.enrolled / stats.capacity) * 100) : 0,
    }));
  }, [courses, departments]);

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    return directory.filter((m) => {
      const roleMatch = directoryFilter === 'All' || m.role === directoryFilter;
      const deptMatch = deptFilter === 'All' || m.department === deptFilter;
      const levelMatch =
        levelFilter === 'All' || m.yearOrTenure.toLowerCase().includes(levelFilter.toLowerCase());
      const queryMatch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.institutionalId.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      return roleMatch && deptMatch && levelMatch && queryMatch;
    });
  }, [directory, directoryFilter, deptFilter, levelFilter, directorySearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return userAccounts;
    return userAccounts.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.institutionalId.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [userAccounts, userSearch]);

  const filteredTuition = useMemo(() => {
    if (tuitionFilter === 'All') return tuition;
    return tuition.filter((t) => t.status === tuitionFilter);
  }, [tuition, tuitionFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditUserFilter.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const roleOk = auditRoleFilter === 'all' || log.actorRole === auditRoleFilter;
      const queryOk =
        !q ||
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q);
      return roleOk && queryOk;
    });
  }, [auditLogs, auditUserFilter, auditRoleFilter]);

  // Session-filtered reports
  const sessionCourses = useMemo(
    () => courses.filter((c) => c.term === reportSession),
    [courses, reportSession]
  );

  const sessionStudentsReport = useMemo(() => {
    const students = directory.filter((d) => d.role === 'Student');
    return students.map((stu) => {
      const registeredCourseIds = studentCourseIdsByStudent[stu.id] || [];
      const termCourses = sessionCourses.filter((c) => registeredCourseIds.includes(c.id));
      return {
        ...stu,
        termCourseCount: termCourses.length,
        termCourseCodes: termCourses.map((c) => c.code).join(', ') || 'None in session',
      };
    });
  }, [directory, studentCourseIdsByStudent, sessionCourses]);

  const sessionLecturersReport = useMemo(() => {
    const lecturers = directory.filter((d) => d.role === 'Lecturer');
    return lecturers.map((lec) => {
      const assigned = sessionCourses.filter(
        (c) => c.lecturerId === lec.id || c.lecturerName === lec.name
      );
      return {
        ...lec,
        assignedCount: assigned.length,
        assignedCodes: assigned.map((c) => c.code).join(', ') || 'No sections in session',
      };
    });
  }, [directory, sessionCourses]);

  const sessionDeptReport = useMemo(() => {
    return departments.map((dept) => {
      const deptCourses = sessionCourses.filter((c) => c.department === dept.name);
      const deptStudents = directory.filter(
        (m) => m.role === 'Student' && m.department === dept.name
      );
      const enrolled = deptCourses.reduce((s, c) => s + c.enrolled, 0);
      const capacity = deptCourses.reduce((s, c) => s + c.capacity, 0);
      return {
        ...dept,
        courseCount: deptCourses.length,
        studentCount: deptStudents.length,
        enrolled,
        capacity,
      };
    });
  }, [departments, sessionCourses, directory]);

  const navItems: NavItem[] = [
    {
      id: 'overview',
      label: 'Operations Overview',
      icon: LayoutDashboard,
      badgeCount: pendingRequests.length,
    },
    { id: 'directory', label: 'Students & Lecturers', icon: Users },
    { id: 'users', label: 'Accounts & Passwords', icon: UserCog },
    { id: 'academics', label: 'Departments & Sessions', icon: Building2 },
    { id: 'courses', label: 'Courses & Exams', icon: BookOpen },
    { id: 'tuition', label: 'Tuition & Fees', icon: CreditCard },
    { id: 'broadcasts', label: 'Announcements', icon: Megaphone },
    { id: 'reports', label: 'System Reports', icon: FileBarChart2 },
    { id: 'settings', label: 'Settings & Audit Logs', icon: Settings },
  ];

  // Handlers
  const openRegistrationModal = (role: 'Student' | 'Lecturer') => {
    setMemberRole(role);
    setMemberName('');
    setMemberEmail('');
    setMemberDept('Computer Science');
    setMemberProgram(role === 'Student' ? 'B.Sc. Computer Science' : 'Lecturer');
    setMemberLevelOrTenure(role === 'Student' ? 'Year 1' : '1 yr tenure');
    setMemberFormError(null);
    setShowMemberModal(true);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberFormError(null);
    if (!memberName.trim() || !memberEmail.trim() || !memberDept.trim()) {
      setMemberFormError('Validation error: Full Name, Email, and Department are required.');
      return;
    }
    const res = await addDirectoryMember({
      institutionalId: '',
      name: memberName.trim(),
      email: memberEmail.trim(),
      role: memberRole,
      department: memberDept,
      programOrTitle:
        memberProgram.trim() || (memberRole === 'Student' ? 'B.Sc. Computer Science' : 'Lecturer'),
      status: 'Active',
      yearOrTenure: memberLevelOrTenure.trim() || (memberRole === 'Student' ? 'Year 1' : '1 yr tenure'),
    });
    if (!res.ok) {
      setMemberFormError(res.error || 'Could not register member.');
      return;
    }
    clearFeedback();
    setStatusMessage(
      `Registered ${memberRole} "${memberName.trim()}" (${memberEmail.trim().toLowerCase()}) and provisioned login access.`
    );
    setShowMemberModal(false);
  };

  const openEditMember = (m: DirectoryMember) => {
    setEditingMember(m);
    setEditMemberName(m.name);
    setEditMemberEmail(m.email);
    setEditMemberDept(m.department);
    setEditMemberProgram(m.programOrTitle);
    setEditMemberYear(m.yearOrTenure);
    setEditMemberError(null);
  };

  const handleLookupMemberById = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupIdError(null);
    const q = lookupIdInput.trim().toLowerCase();
    if (!q) {
      setLookupIdError('Enter an Institutional ID (e.g. STU-2026-0419 or FAC-1084) to update.');
      return;
    }
    const match = directory.find(
      (m) => m.institutionalId.toLowerCase() === q || m.id.toLowerCase() === q
    );
    if (!match) {
      setLookupIdError(`Member not found: no active or archived record matches ID "${lookupIdInput.trim()}".`);
      return;
    }
    setLookupIdInput('');
    openEditMember(match);
  };

  const handleSaveEditMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    setEditMemberError(null);
    const res = await updateDirectoryMember(editingMember.id, {
      name: editMemberName,
      email: editMemberEmail,
      department: editMemberDept,
      programOrTitle: editMemberProgram,
      yearOrTenure: editMemberYear,
    });
    if (!res.ok) {
      setEditMemberError(res.error || 'Failed to update member.');
      return;
    }
    clearFeedback();
    setStatusMessage(`Updated ${editingMember.role.toLowerCase()} record for ${editMemberName.trim()}.`);
    setEditingMember(null);
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewAcctError(null);
    const res = await createUserAccount({
      name: newAcctName,
      email: newAcctEmail,
      role: newAcctRole,
      department: newAcctDept,
      titleOrProgram: newAcctTitle,
    });
    if (!res.ok) {
      setNewAcctError(res.error || 'Could not create user account.');
      return;
    }
    clearFeedback();
    setStatusMessage(`Created ${newAcctRole} account for ${newAcctName.trim()} (${newAcctEmail.trim().toLowerCase()}).`);
    setNewAcctName('');
    setNewAcctEmail('');
    setNewAcctTitle('');
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCourseError(null);
    const matchedLecturer = activeLecturers.find((l) => l.name === courseLecturer);
    const res = await addCourse({
      code: courseCode.trim().toUpperCase(),
      title: courseTitle.trim(),
      department: courseDept,
      credits: Number(courseCredits) || 3,
      lecturerId: matchedLecturer?.id || 'fac-1084',
      lecturerName: courseLecturer,
      schedule: courseSchedule.trim(),
      room: courseRoom.trim(),
      capacity: Number(courseCapacity) || 35,
      term: activeSession,
      level: courseLevel,
      description: `Scheduled via Office of the Registrar for ${activeSession}.`,
    });
    if (!res.ok) {
      setCourseError(res.error || 'Could not schedule course.');
      return;
    }
    clearFeedback();
    setStatusMessage(
      `Scheduled ${courseCode.trim().toUpperCase()} (${courseTitle.trim()}) in ${courseRoom.trim()}.`
    );
    setCourseCode('');
    setCourseTitle('');
    setShowCourseModal(false);
  };

  const openEditCourse = (c: Course) => {
    setEditingCourse(c);
    setEditCourseTitle(c.title);
    setEditCourseDept(c.department);
    setEditCourseCredits(String(c.credits));
    setEditCourseSchedule(c.schedule);
    setEditCourseRoom(c.room);
    setEditCourseCapacity(String(c.capacity));
    setEditCourseLevel(c.level || '300 Level · Year 3');
    setEditCourseError(null);
  };

  const handleSaveCourseEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setEditCourseError(null);
    const res = await updateCourseDetails(editingCourse.id, {
      title: editCourseTitle,
      department: editCourseDept,
      credits: Number(editCourseCredits) || 3,
      schedule: editCourseSchedule,
      room: editCourseRoom,
      capacity: Number(editCourseCapacity) || 35,
      level: editCourseLevel,
    });
    if (!res.ok) {
      setEditCourseError(res.error || 'Could not update course.');
      return;
    }
    clearFeedback();
    setStatusMessage(`Updated details for ${editingCourse.code}.`);
    setEditingCourse(null);
  };

  const handleAssignLecturer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssignError(null);
    const res = await assignLecturerToCourse(assignCourseId, assignLecturerId);
    if (!res.ok) {
      setAssignError(res.error || 'Assignment rejected.');
      return;
    }
    const crs = courses.find((c) => c.id === assignCourseId);
    const lec = directory.find((d) => d.id === assignLecturerId);
    clearFeedback();
    setStatusMessage(
      `Saved the assignment of ${lec?.name || 'Lecturer'} to ${crs?.code || 'course'} in the backend.`
    );
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setBroadcastError(null);
    const res = publishAnnouncement({
      title: broadcastTitle.trim(),
      body: broadcastBody.trim(),
      authorName: currentUser?.name || 'Elena Rostova',
      authorRole: currentUser?.titleOrProgram || 'Dean of Academic Operations',
      audience: broadcastAudience,
      category: broadcastCategory,
    });
    if (!res.ok) {
      setBroadcastError(res.error || 'Announcement title and body are required.');
      return;
    }
    clearFeedback();
    setStatusMessage(`Broadcast "${broadcastTitle.trim()}" published to ${broadcastAudience}.`);
    setBroadcastTitle('');
    setBroadcastBody('');
  };

  const handleSaveEditedAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnn) return;
    const res = updateAnnouncement(editingAnn.id, {
      title: editAnnTitle,
      body: editAnnBody,
      audience: editAnnAudience,
      category: editAnnCategory,
    });
    if (!res.ok) {
      setErrorBanner(res.error || 'Announcement title and body cannot be empty.');
      return;
    }
    clearFeedback();
    setStatusMessage(`Updated announcement "${editAnnTitle.trim()}".`);
    setEditingAnn(null);
  };

  const handleDownloadReportCsv = () => {
    let csv = '';
    if (reportType === 'students') {
      csv = [
        'Institutional ID,Name,Email,Department,Program,Level,Status,Courses in Session',
        ...sessionStudentsReport.map(
          (s) =>
            `"${s.institutionalId}","${s.name}","${s.email}","${s.department}","${s.programOrTitle}","${s.yearOrTenure}","${s.status}","${s.termCourseCodes}"`
        ),
      ].join('\n');
    } else if (reportType === 'lecturers') {
      csv = [
        'Staff ID,Name,Email,Department,Rank,Status,Assigned Courses in Session',
        ...sessionLecturersReport.map(
          (l) =>
            `"${l.institutionalId}","${l.name}","${l.email}","${l.department}","${l.programOrTitle}","${l.status}","${l.assignedCodes}"`
        ),
      ].join('\n');
    } else {
      csv = [
        'Code,Department,Head of Department,Building,Students,Courses in Session,Enrolled Seats,Total Capacity',
        ...sessionDeptReport.map(
          (d) =>
            `"${d.code}","${d.name}","${d.headOfDepartment}","${d.building}",${d.studentCount},${d.courseCount},${d.enrolled},${d.capacity}`
        ),
      ].join('\n');
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `group10_${reportType}_${reportSession.replace(/\s+/g, '_').toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded ${reportType} report CSV for ${reportSession}.`);
  };

  const handleSaveSystemSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    const res = updateSystemSettings({
      maxCourseLoadCredits: Number(maxCreditsInput),
      maxUploadSizeMb: Number(maxUploadInput),
      passMarkPercent: Number(passMarkInput),
      defaultTuitionFcfa: Number(defaultTuitionInput),
      academicEmailDomain: domainInput,
    });
    if (!res.ok) {
      setSettingsError(res.error || 'Invalid system settings.');
      return;
    }
    clearFeedback();
    setStatusMessage('Saved institutional system settings and logged configuration change.');
  };

  return (
    <PortalShell
      requiredRole="admin"
      portalSubtitle={`${currentUser?.titleOrProgram || 'Administration'} · ${currentUser?.institutionalId || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => {
        setActiveTab(id as AdminTab);
        clearFeedback();
      }}
    >
      {statusMessage && (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-[#b7e4d1] bg-[#e6f6ef] px-4 py-3 text-sm font-medium text-[#006242]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            aria-label="Dismiss status message"
            className="rounded-md p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-error/40 bg-error-container px-4 py-3 text-sm font-medium text-error">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            aria-label="Dismiss error message"
            className="rounded-md p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Institutional Operations · {activeSession}
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Monitor registered students, lecturers, academic departments, registrar requests, and tuition collection.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('directory');
                  openRegistrationModal('Student');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Register Student</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('courses');
                  setCourseError(null);
                  setShowCourseModal(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright whitespace-nowrap"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Schedule Course</span>
              </button>
              <button
                type="button"
                onClick={expireSession}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2 text-xs font-semibold text-ink-variant hover:bg-surface-low hover:text-ink whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simulate Session Expiry</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Total Registered Students</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {studentCount}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Active cohort · {activeSession}</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Total Lecturers</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {lecturerCount}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Across {departments.length} departments</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Scheduled Courses</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {courses.length}
              </p>
              <p className="mt-1 text-xs text-ink-variant">{auditLogs.length} audit events logged</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Tuition Collected</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {feeCollectionRate}
              </p>
              <p className="mt-1 text-xs text-tertiary font-medium">FCFA campus ledger</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-6">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Department Seat Utilization
              </h2>
              <div className="space-y-4">
                {departmentStats.map((d) => (
                  <div key={d.dept}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{d.dept}</span>
                      <span className="font-mono text-ink-variant tabular-nums">
                        {d.enrolled}/{d.capacity} seats ({d.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min(100, d.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Registrar Enrollment Requests
                </h2>
                <span className="font-mono text-xs text-ink-variant tabular-nums">
                  {pendingRequests.length} pending
                </span>
              </div>

              {enrollmentRequests.length === 0 ? (
                <p className="text-sm text-ink-variant">No enrollment requests on file.</p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {enrollmentRequests.map((req) => (
                    <div key={req.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                            <span className="font-semibold text-ink">{req.studentName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-primary">{req.courseCode}</span>
                            <span aria-hidden="true">·</span>
                            <span>{req.requestType}</span>
                          </div>
                          <p className="mt-1 text-xs text-ink-variant">{req.reason}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {req.status === 'Pending' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  resolveEnrollmentRequest(req.id, 'Approved');
                                  setStatusMessage(
                                    `Approved ${req.requestType} (${req.courseCode}) for ${req.studentName}.`
                                  );
                                }}
                                className="min-h-[36px] rounded-lg bg-tertiary px-3 py-1.5 text-xs font-semibold text-white hover:bg-tertiary-container"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  resolveEnrollmentRequest(req.id, 'Declined');
                                  setStatusMessage(
                                    `Declined ${req.requestType} (${req.courseCode}) for ${req.studentName}.`
                                  );
                                }}
                                className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                              >
                                Decline
                              </button>
                            </>
                          ) : (
                            <StatusBadge
                              label={req.status}
                              tone={
                                req.status === 'Approved' || req.status === 'Registered'
                                  ? 'success'
                                  : 'error'
                              }
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Academic Window Controls
              </h2>
              <p className="mt-1 text-xs text-ink-variant">
                Publish or restrict student access to registration, exam timetables, and grades.
              </p>

              <div className="mt-4 divide-y divide-outline-variant/60">
                <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
                  <div>
                    <p className="text-sm font-semibold text-ink">Course Registration</p>
                    <p className="text-xs text-ink-variant">
                      {settings.registrationOpen ? `Open for ${activeSession}` : 'Closed by Registrar'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await toggleAcademicSetting('registrationOpen');
                      if (!result.ok) {
                        setErrorBanner(result.error || 'Could not update course registration.');
                        return;
                      }
                      setStatusMessage(
                        `Course registration is now ${settings.registrationOpen ? 'closed' : 'open'}.`
                      );
                    }}
                    className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                      settings.registrationOpen
                        ? 'bg-tertiary text-white hover:bg-tertiary-container'
                        : 'border border-outline-variant bg-surface-low text-ink'
                    }`}
                  >
                    {settings.registrationOpen ? 'Open' : 'Closed'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">Exam Timetable</p>
                    <p className="text-xs text-ink-variant">
                      {settings.examTimetablePublished
                        ? 'Visible in Student Portal'
                        : 'Hidden until published'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await toggleAcademicSetting('examTimetablePublished');
                      if (!result.ok) {
                        setErrorBanner(result.error || 'Could not update the exam timetable setting.');
                        return;
                      }
                      setStatusMessage(
                        `Examination timetable ${settings.examTimetablePublished ? 'unpublished' : 'published'}.`
                      );
                    }}
                    className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                      settings.examTimetablePublished
                        ? 'bg-tertiary text-white hover:bg-tertiary-container'
                        : 'border border-outline-variant bg-surface-low text-ink'
                    }`}
                  >
                    {settings.examTimetablePublished ? 'Published' : 'Hidden'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
                  <div>
                    <p className="text-sm font-semibold text-ink">Examination Results</p>
                    <p className="text-xs text-ink-variant">
                      {settings.resultsPublished
                        ? 'Published to student transcripts'
                        : 'Withheld for moderation'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const result = await toggleAcademicSetting('resultsPublished');
                      if (!result.ok) {
                        setErrorBanner(result.error || 'Could not update results publication.');
                        return;
                      }
                      setStatusMessage(
                        `Examination results ${settings.resultsPublished ? 'unpublished' : 'published'}.`
                      );
                    }}
                    className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                      settings.resultsPublished
                        ? 'bg-tertiary text-white hover:bg-tertiary-container'
                        : 'border border-outline-variant bg-surface-low text-ink'
                    }`}
                  >
                    {settings.resultsPublished ? 'Published' : 'Hidden'}
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Official Transcript Requests
                </h2>
                <span className="font-mono text-xs text-ink-variant tabular-nums">
                  {transcriptRequests.length} total
                </span>
              </div>

              {transcriptRequests.length === 0 ? (
                <p className="text-sm text-ink-variant">No transcript requests on file.</p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {transcriptRequests.map((tr) => (
                    <div
                      key={tr.id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink">
                          {tr.studentName}{' '}
                          <span className="font-mono text-xs font-normal text-ink-variant">
                            ({tr.studentId})
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-ink-variant">
                          {tr.deliveryMethod} · {tr.recipient}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge
                          label={tr.status}
                          tone={
                            tr.status === 'Ready'
                              ? 'success'
                              : tr.status === 'Processing'
                                ? 'primary'
                                : 'warning'
                          }
                        />
                        {tr.status !== 'Ready' && (
                          <button
                            type="button"
                            onClick={() => {
                              resolveTranscriptRequest(tr.id, 'Ready');
                              setStatusMessage(
                                `Marked transcript request for ${tr.studentName} as Ready.`
                              );
                            }}
                            className="min-h-[34px] rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                          >
                            Mark Ready
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* 2. STUDENTS & LECTURERS DIRECTORY TAB */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Student & Lecturer Records
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Register students and lecturers, filter by department or level, update records, or deactivate/delete accounts.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openRegistrationModal('Student')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Register Student</span>
              </button>
              <button
                type="button"
                onClick={() => openRegistrationModal('Lecturer')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low whitespace-nowrap"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Register Lecturer</span>
              </button>
            </div>
          </div>

          {/* Search & Multi-Facet Filter Bar */}
          <div className="space-y-3 rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1">
                  {(['All', 'Student', 'Lecturer'] as const).map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setDirectoryFilter(role)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        directoryFilter === role
                          ? 'bg-surface-lowest text-ink shadow-sm'
                          : 'text-ink-variant hover:text-ink'
                      }`}
                    >
                      {role === 'All' ? 'All Members' : `${role}s`}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="Filter by department"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 text-xs font-medium text-ink"
                >
                  <option value="All">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by academic level"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 text-xs font-medium text-ink"
                >
                  <option value="All">All Levels</option>
                  {academicLevels.map((lvl) => (
                    <option key={lvl.id} value={lvl.label}>
                      {lvl.label} ({lvl.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  placeholder="Search ID (e.g. STU-2026-0419), name..."
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface pl-9 pr-3 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Direct Record ID Lookup */}
            <form
              onSubmit={handleLookupMemberById}
              noValidate
              className="flex flex-col gap-2 border-t border-outline-variant/60 pt-3 sm:flex-row sm:items-center"
            >
              <label htmlFor="lookup-id-input" className="text-xs font-semibold text-ink-variant whitespace-nowrap">
                Direct Edit by ID:
              </label>
              <input
                id="lookup-id-input"
                type="text"
                value={lookupIdInput}
                onChange={(e) => {
                  setLookupIdInput(e.target.value);
                  setLookupIdError(null);
                }}
                placeholder="Enter Student or Staff ID (e.g. STU-2026-0419 or STU-9999)"
                className="min-h-[38px] flex-1 rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[38px] rounded-lg border border-outline-variant bg-surface-low px-3.5 text-xs font-semibold text-ink hover:bg-surface-container whitespace-nowrap"
              >
                Locate & Edit Record
              </button>
            </form>
            {lookupIdError && (
              <p className="text-xs font-medium text-error">{lookupIdError}</p>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            {filteredDirectory.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-display text-base font-semibold text-ink">
                  No matching records found
                </p>
                <p className="mt-1 text-sm text-ink-variant">
                  No student or lecturer records match your current search or filter criteria.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryFilter('All');
                    setDeptFilter('All');
                    setLevelFilter('All');
                    setDirectorySearch('');
                  }}
                  className="mt-4 inline-flex min-h-[38px] items-center rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink hover:bg-surface-low"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">ID</th>
                      <th className="px-4 py-3.5">Member</th>
                      <th className="px-4 py-3.5">Role</th>
                      <th className="px-4 py-3.5">Department & Level</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {filteredDirectory.map((member) => (
                      <tr key={member.id} className="hover:bg-surface-low/50">
                        <td className="px-5 py-3.5 font-mono text-xs text-ink-variant tabular-nums">
                          {member.institutionalId}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink">{member.name}</p>
                          <p className="font-mono text-xs text-ink-variant">{member.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-ink">
                          {member.role}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-xs font-semibold text-ink">{member.department}</p>
                          <p className="text-xs text-ink-variant">
                            {member.programOrTitle} · {member.yearOrTenure}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge
                            label={member.status}
                            tone={
                              member.status === 'Active'
                                ? 'success'
                                : member.status === 'On Leave' || member.status === 'Academic Review'
                                  ? 'warning'
                                  : 'error'
                            }
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditMember(member)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                            >
                              <Edit3 className="h-3 w-3" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            {member.status === 'Deactivated' ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  const result = await updateMemberStatus(member.id, 'Active');
                                  if (!result.ok) {
                                    setErrorBanner(result.error || 'Could not reactivate account.');
                                    return;
                                  }
                                  setStatusMessage(`Reactivated ${member.name} (${member.institutionalId}).`);
                                }}
                                className="min-h-[34px] rounded-md bg-tertiary px-2.5 text-xs font-semibold text-white hover:bg-tertiary-container"
                              >
                                Reactivate
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeactivateMember(member)}
                                className="min-h-[34px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:border-warning hover:text-warning"
                              >
                                Deactivate
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMember(member)}
                              aria-label={`Delete ${member.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant text-ink-variant hover:border-error hover:text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. USER ACCOUNTS & PASSWORDS TAB */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              User Accounts & Demo Passwords
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Create local demo accounts, set roles, and manage demo access.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Create User Account */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="font-display text-lg font-semibold text-ink">
                Create User Account
              </h2>
              <p className="mt-1 text-xs text-ink-variant">
                Assign valid system roles (Student, Lecturer, or Administrator). Unsupported roles are rejected.
              </p>
              <p className="mt-1 text-xs text-ink-variant">
                Local demo accounts use password123. No self-service sign-up is available.
              </p>

              {newAcctError && (
                <div role="alert" className="mt-4 rounded-lg border border-error/40 bg-error-container px-3.5 py-2.5 text-xs font-medium text-error">
                  {newAcctError}
                </div>
              )}

              <form onSubmit={handleCreateAccount} noValidate className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="acct-name" className="mb-1.5 block text-xs font-semibold text-ink">
                    Full Name
                  </label>
                  <input
                    id="acct-name"
                    type="text"
                    value={newAcctName}
                    onChange={(e) => setNewAcctName(e.target.value)}
                    placeholder="e.g. Nadine Fomba"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="acct-email" className="mb-1.5 block text-xs font-semibold text-ink">
                    Institutional Email
                  </label>
                  <input
                    id="acct-email"
                    type="email"
                    value={newAcctEmail}
                    onChange={(e) => setNewAcctEmail(e.target.value)}
                    placeholder={`user@${settings.academicEmailDomain}`}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="acct-role" className="mb-1.5 block text-xs font-semibold text-ink">
                    Account Role
                  </label>
                  <select
                    id="acct-role"
                    value={newAcctRole}
                    onChange={(e) => setNewAcctRole(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  >
                    <option value="student">Student (student)</option>
                    <option value="lecturer">Lecturer (lecturer)</option>
                    <option value="admin">System Administrator (admin)</option>
                    <option value="guest_auditor">Unsupported Role (guest_auditor)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="acct-dept" className="mb-1.5 block text-xs font-semibold text-ink">
                    Department / Unit
                  </label>
                  <select
                    id="acct-dept"
                    value={newAcctDept}
                    onChange={(e) => setNewAcctDept(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                    <option value="Office of the Registrar">Office of the Registrar</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="acct-title" className="mb-1.5 block text-xs font-semibold text-ink">
                    Title or Program
                  </label>
                  <input
                    id="acct-title"
                    type="text"
                    value={newAcctTitle}
                    onChange={(e) => setNewAcctTitle(e.target.value)}
                    placeholder="e.g. Assistant Registrar or B.Sc. Computer Science"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Provision Account</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Password Management */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-ink">
                  User Password Management
                </h2>
              </div>
              <p className="mt-1 text-xs text-ink-variant">
                Local demo only: password changes stay in this browser; no email is sent.
              </p>

              {pwdActionError && (
                <div role="alert" className="mt-4 rounded-lg border border-error/40 bg-error-container px-3.5 py-2.5 text-xs font-medium text-error">
                  {pwdActionError}
                </div>
              )}

              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="pwd-identifier" className="mb-1.5 block text-xs font-semibold text-ink">
                    User Email or Institutional ID
                  </label>
                  <input
                    id="pwd-identifier"
                    type="text"
                    value={pwdIdentifier}
                    onChange={(e) => {
                      setPwdIdentifier(e.target.value);
                      setPwdActionError(null);
                    }}
                    placeholder="e.g. steve@group10academy.edu or STU-2026-0419"
                    className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPwdActionError(null);
                      const res = initiateUserPasswordReset(pwdIdentifier);
                      if (!res.ok) {
                        setPwdActionError(res.error || 'User not found.');
                        return;
                      }
                      clearFeedback();
                      setStatusMessage(
                        `Local demo password reset for "${pwdIdentifier.trim()}". Temporary password: TempPass2026!. No email is sent.`
                      );
                    }}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Initiate Password Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwdActionError(null);
                      const res = requirePasswordChangeNextLogin(pwdIdentifier);
                      if (!res.ok) {
                        setPwdActionError(res.error || 'User not found.');
                        return;
                      }
                      clearFeedback();
                      setStatusMessage(
                        `Mandatory password update enabled for "${pwdIdentifier.trim()}" at their next sign-in.`
                      );
                    }}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Force Password Change at Next Login</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          {/* All User Accounts Table */}
          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="flex flex-col justify-between gap-3 border-b border-outline-variant/60 px-5 py-4 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-semibold text-ink">
                Institutional User Accounts ({filteredUsers.length})
              </h2>
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter accounts..."
                  className="min-h-[38px] w-full rounded-lg border border-outline-variant bg-surface pl-9 pr-3 text-xs text-ink focus:border-primary focus:outline-none"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                    <th className="px-5 py-3">ID</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Assigned Role</th>
                    <th className="px-4 py-3">Security Status</th>
                    <th className="px-5 py-3 text-right">Account Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {filteredUsers.map((acct) => {
                    const isForced = Boolean(forcePasswordResetByEmail[acct.email.toLowerCase()]);
                    const acctStatus = acct.status === 'Deactivated' ? 'Deactivated' : 'Active';
                    return (
                      <tr key={acct.id} className="hover:bg-surface-low/50">
                        <td className="px-5 py-3 font-mono text-xs text-ink-variant tabular-nums">
                          {acct.institutionalId}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-ink">{acct.name}</p>
                          <p className="font-mono text-xs text-ink-variant">{acct.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Assign role for ${acct.name}`}
                            value={acct.role}
                            onChange={(e) => {
                              const res = assignUserRole(acct.id, e.target.value);
                              if (!res.ok) {
                                setErrorBanner(res.error || 'Invalid role.');
                                return;
                              }
                              clearFeedback();
                              setStatusMessage(`Assigned role "${e.target.value}" to ${acct.name}.`);
                            }}
                            className="min-h-[34px] rounded-md border border-outline-variant bg-surface px-2.5 text-xs font-semibold text-ink"
                          >
                            <option value="student">student</option>
                            <option value="lecturer">lecturer</option>
                            <option value="admin">admin</option>
                            <option value="invalid_role">invalid_role (Test Reject)</option>
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge
                              label={acctStatus}
                              tone={acctStatus === 'Active' ? 'success' : 'error'}
                            />
                            {isForced && (
                              <span className="text-xs font-medium text-warning">
                                Reset Required on Login
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                requirePasswordChangeNextLogin(acct.email);
                                clearFeedback();
                                setStatusMessage(`Flagged ${acct.email} for password change on next login.`);
                              }}
                              className="min-h-[32px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                            >
                              Require Reset
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const next = acctStatus === 'Active' ? 'Deactivated' : 'Active';
                                const result = await setAccountStatus(acct.id, next);
                                if (!result.ok) {
                                  setErrorBanner(result.error || 'Could not update account status.');
                                  return;
                                }
                                clearFeedback();
                                setStatusMessage(`${acct.name} account is now ${next}.`);
                              }}
                              className={`min-h-[32px] rounded-md px-2.5 text-xs font-semibold ${
                                acctStatus === 'Active'
                                  ? 'border border-outline-variant text-ink hover:border-error hover:text-error'
                                  : 'bg-tertiary text-white hover:bg-tertiary-container'
                              }`}
                            >
                              {acctStatus === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. DEPARTMENTS & ACADEMIC STRUCTURE TAB */}
      {activeTab === 'academics' && (
        <div className="space-y-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Departments & Academic Structure
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Manage academic departments, year levels, and official semesters/sessions.
            </p>
          </div>

          {/* Department Management */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">Create Department</h2>
              {deptError && (
                <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                  {deptError}
                </div>
              )}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  setDeptError(null);
                  const res = createDepartment({
                    code: deptCode,
                    name: deptName,
                    headOfDepartment: deptHod,
                    building: deptBuilding,
                  });
                  if (!res.ok) {
                    setDeptError(res.error || 'Could not create department.');
                    return;
                  }
                  clearFeedback();
                  setStatusMessage(`Created department ${deptCode.trim().toUpperCase()} · ${deptName.trim()}.`);
                  setDeptCode('');
                  setDeptName('');
                  setDeptHod('');
                  setDeptBuilding('');
                }}
                className="mt-4 space-y-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label htmlFor="dept-code" className="mb-1 block text-xs font-semibold text-ink">
                      Code
                    </label>
                    <input
                      id="dept-code"
                      type="text"
                      value={deptCode}
                      onChange={(e) => setDeptCode(e.target.value)}
                      placeholder="AI"
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="dept-name" className="mb-1 block text-xs font-semibold text-ink">
                      Department Name
                    </label>
                    <input
                      id="dept-name"
                      type="text"
                      value={deptName}
                      onChange={(e) => setDeptName(e.target.value)}
                      placeholder="e.g. Artificial Intelligence"
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="dept-hod" className="mb-1 block text-xs font-semibold text-ink">
                    Head of Department
                  </label>
                  <input
                    id="dept-hod"
                    type="text"
                    value={deptHod}
                    onChange={(e) => setDeptHod(e.target.value)}
                    placeholder="e.g. Dr. Samuel Mbarga"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="dept-bldg" className="mb-1 block text-xs font-semibold text-ink">
                    Building / Wing
                  </label>
                  <input
                    id="dept-bldg"
                    type="text"
                    value={deptBuilding}
                    onChange={(e) => setDeptBuilding(e.target.value)}
                    placeholder="e.g. ICT Innovation Hub"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Department</span>
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Academic Departments ({departments.length})
              </h2>
              <div className="divide-y divide-outline-variant/60">
                {departments.map((d) => (
                  <div key={d.id} className="py-3.5 first:pt-0 last:pb-0">
                    {editingDeptId === d.id ? (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          value={editDeptCode}
                          onChange={(e) => setEditDeptCode(e.target.value)}
                          placeholder="Code"
                          className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editDeptName}
                          onChange={(e) => setEditDeptName(e.target.value)}
                          placeholder="Name"
                          className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editDeptHod}
                          onChange={(e) => setEditDeptHod(e.target.value)}
                          placeholder="Head of Department"
                          className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          value={editDeptBuilding}
                          onChange={(e) => setEditDeptBuilding(e.target.value)}
                          placeholder="Building"
                          className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                        />
                        <div className="flex gap-2 sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => {
                              const res = updateDepartment(d.id, {
                                code: editDeptCode,
                                name: editDeptName,
                                headOfDepartment: editDeptHod,
                                building: editDeptBuilding,
                              });
                              if (!res.ok) {
                                setErrorBanner(res.error || 'Could not update department.');
                                return;
                              }
                              setEditingDeptId(null);
                              clearFeedback();
                              setStatusMessage(`Updated department ${editDeptName}.`);
                            }}
                            className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingDeptId(null)}
                            className="min-h-[34px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            <span className="font-mono text-primary">{d.code}</span> · {d.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-variant">
                            HOD: {d.headOfDepartment} · {d.building}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeptId(d.id);
                            setEditDeptCode(d.code);
                            setEditDeptName(d.name);
                            setEditDeptHod(d.headOfDepartment);
                            setEditDeptBuilding(d.building);
                          }}
                          className="self-start min-h-[34px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low sm:self-auto"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Academic Sessions & Levels */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="mb-4 flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-ink">
                  Academic Sessions & Semesters
                </h2>
              </div>

              {sessionError && (
                <div className="mb-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                  {sessionError}
                </div>
              )}

              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  setSessionError(null);
                  const res = createAcademicSession({
                    name: sessionName,
                    semester: sessionSemester,
                    startDate: sessionStart,
                    endDate: sessionEnd,
                  });
                  if (!res.ok) {
                    setSessionError(res.error || 'Invalid session details.');
                    return;
                  }
                  clearFeedback();
                  setStatusMessage(`Created academic session "${sessionName.trim()}".`);
                  setSessionName('');
                  setSessionStart('');
                  setSessionEnd('');
                }}
                className="mb-5 grid grid-cols-1 gap-3 rounded-lg border border-outline-variant/70 bg-surface-low p-4 sm:grid-cols-4"
              >
                <div className="sm:col-span-2">
                  <label htmlFor="ses-name" className="mb-1 block text-xs font-semibold text-ink">
                    Session Name
                  </label>
                  <input
                    id="ses-name"
                    type="text"
                    value={sessionName}
                    onChange={(e) => setSessionName(e.target.value)}
                    placeholder="e.g. Summer 2027"
                    className="min-h-[38px] w-full rounded border border-outline-variant bg-surface px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="ses-sem" className="mb-1 block text-xs font-semibold text-ink">
                    Semester
                  </label>
                  <select
                    id="ses-sem"
                    value={sessionSemester}
                    onChange={(e) =>
                      setSessionSemester(e.target.value as 'Semester 1' | 'Semester 2')
                    }
                    className="min-h-[38px] w-full rounded border border-outline-variant bg-surface px-2 text-xs"
                  >
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="min-h-[38px] w-full rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    Add Session
                  </button>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ses-start" className="mb-1 block text-xs font-semibold text-ink">
                    Start Date
                  </label>
                  <input
                    id="ses-start"
                    type="date"
                    value={sessionStart}
                    onChange={(e) => setSessionStart(e.target.value)}
                    className="min-h-[38px] w-full rounded border border-outline-variant bg-surface px-2.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ses-end" className="mb-1 block text-xs font-semibold text-ink">
                    End Date
                  </label>
                  <input
                    id="ses-end"
                    type="date"
                    value={sessionEnd}
                    onChange={(e) => setSessionEnd(e.target.value)}
                    className="min-h-[38px] w-full rounded border border-outline-variant bg-surface px-2.5 text-xs"
                  />
                </div>
              </form>

              <div className="divide-y divide-outline-variant/60">
                {academicSessions.map((ses) => (
                  <div key={ses.id} className="py-3.5 first:pt-0 last:pb-0">
                    {editingSessionId === ses.id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink">{ses.name}</span>
                        <input
                          type="date"
                          value={editSesStart}
                          onChange={(e) => setEditSesStart(e.target.value)}
                          className="min-h-[34px] rounded border border-outline-variant bg-surface px-2 text-xs"
                        />
                        <input
                          type="date"
                          value={editSesEnd}
                          onChange={(e) => setEditSesEnd(e.target.value)}
                          className="min-h-[34px] rounded border border-outline-variant bg-surface px-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const res = updateAcademicSessionDates(ses.id, {
                              startDate: editSesStart,
                              endDate: editSesEnd,
                            });
                            if (!res.ok) {
                              setErrorBanner(res.error || 'Invalid dates.');
                              return;
                            }
                            setEditingSessionId(null);
                            clearFeedback();
                            setStatusMessage(`Updated dates for ${ses.name}.`);
                          }}
                          className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSessionId(null)}
                          className="min-h-[34px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-ink">{ses.name}</span>
                            {ses.isActive && <StatusBadge label="Active Session" tone="success" />}
                          </div>
                          <p className="mt-0.5 font-mono text-xs text-ink-variant tabular-nums">
                            {ses.semester} Semester · {ses.startDate} to {ses.endDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSessionId(ses.id);
                              setEditSesStart(ses.startDate);
                              setEditSesEnd(ses.endDate);
                            }}
                            className="min-h-[34px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            Edit Dates
                          </button>
                          {!ses.isActive && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveAcademicSession(ses.id);
                                clearFeedback();
                                setStatusMessage(`Set ${ses.name} as the active academic session.`);
                              }}
                              className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                            >
                              Set Active
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Academic Levels */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">Academic Levels</h2>
              <p className="mt-1 text-xs text-ink-variant">
                Define progression levels (100–500 Level) and credit prerequisites.
              </p>

              {levelError && (
                <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                  {levelError}
                </div>
              )}

              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  setLevelError(null);
                  const res = createAcademicLevel({
                    code: levelCode,
                    label: levelLabel,
                    minCredits: Number(levelMinCredits) || 0,
                  });
                  if (!res.ok) {
                    setLevelError(res.error || 'Could not add academic level.');
                    return;
                  }
                  clearFeedback();
                  setStatusMessage(`Added academic level ${levelCode} (${levelLabel}).`);
                  setLevelCode('');
                  setLevelLabel('');
                  setLevelMinCredits('120');
                }}
                className="mt-4 grid grid-cols-3 gap-2"
              >
                <input
                  type="text"
                  value={levelCode}
                  onChange={(e) => setLevelCode(e.target.value)}
                  placeholder="Code (500)"
                  className="min-h-[38px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                />
                <input
                  type="text"
                  value={levelLabel}
                  onChange={(e) => setLevelLabel(e.target.value)}
                  placeholder="Label (Year 5)"
                  className="min-h-[38px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                />
                <button
                  type="submit"
                  className="min-h-[38px] rounded-lg bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Add Level
                </button>
              </form>

              <div className="mt-4 divide-y divide-outline-variant/60">
                {academicLevels.map((lvl) => (
                  <div key={lvl.id} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="font-semibold text-ink">
                      <span className="font-mono text-primary">{lvl.code} Level</span> · {lvl.label}
                    </span>
                    <span className="font-mono text-xs text-ink-variant tabular-nums">
                      Min {lvl.minCredits} cr
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 5. COURSES, LECTURER ASSIGNMENTS & EXAMS TAB */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Course Catalog, Assignments & Exams
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Create or edit ICT & Computer Science courses, assign lecturers, manage exam slots, and approve results.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCourseError(null);
                setShowCourseModal(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright sm:self-auto whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create New Course</span>
            </button>
          </div>

          {/* Lecturer Course Assignment Panel */}
          <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Assign Lecturer to Course
            </h2>
            <p className="mt-0.5 text-xs text-ink-variant">
              Assignments synchronize immediately with the Faculty Portal and course schedules.
            </p>
            {assignError && (
              <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {assignError}
              </div>
            )}
            <form
              onSubmit={handleAssignLecturer}
              noValidate
              className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              <select
                aria-label="Select course for lecturer assignment"
                value={assignCourseId}
                onChange={(e) => {
                  setAssignCourseId(e.target.value);
                  setAssignError(null);
                }}
                className="min-h-[40px] rounded-lg border border-outline-variant bg-surface px-3 text-xs font-medium text-ink"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
                <option value="invalid-course-999">Invalid Course ID (Test Reject)</option>
              </select>

              <select
                aria-label="Select lecturer to assign"
                value={assignLecturerId}
                onChange={(e) => {
                  setAssignLecturerId(e.target.value);
                  setAssignError(null);
                }}
                className="min-h-[40px] rounded-lg border border-outline-variant bg-surface px-3 text-xs font-medium text-ink"
              >
                {activeLecturers.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.institutionalId})
                  </option>
                ))}
                <option value="fac-nonexistent">Nonexistent Lecturer (Test Reject)</option>
              </select>

              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Assign Lecturer
              </button>
            </form>
          </section>

          {/* Courses Table */}
          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                    <th className="px-5 py-3.5">Course</th>
                    <th className="px-4 py-3.5">Department & Level</th>
                    <th className="px-4 py-3.5">Assigned Lecturer</th>
                    <th className="px-4 py-3.5">Schedule & Hall</th>
                    <th className="px-4 py-3.5 text-right">Enrollment</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {courses.map((c) => (
                    <tr key={c.id} className="hover:bg-surface-low/50">
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {c.code} · {c.credits} cr
                        </span>
                        <p className="font-semibold text-ink">{c.title}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-ink">{c.department}</p>
                        <p className="text-xs text-ink-variant">{c.level || '300 Level'}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-ink">
                        {c.lecturerName}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-medium text-ink">{c.schedule}</p>
                        <p className="text-xs text-ink-variant">{c.room}</p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-ink">
                        {c.enrolled} / {c.capacity}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditCourse(c)}
                            className="min-h-[32px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteCourseError(null);
                              setConfirmDeleteCourse(c);
                            }}
                            aria-label={`Delete ${c.code}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant text-ink-variant hover:border-error hover:text-error"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Examination Timetable Management */}
          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="flex items-center justify-between border-b border-outline-variant/60 px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Examination Timetable Slots
                </h2>
                <p className="text-xs text-ink-variant">
                  Updates publish immediately to the Student Examination Timetable.
                </p>
              </div>
              <StatusBadge
                label={settings.examTimetablePublished ? 'Published' : 'Hidden'}
                tone={settings.examTimetablePublished ? 'success' : 'warning'}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                    <th className="px-5 py-3">Course</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Venue</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {exams.map((ex) => (
                    <tr key={ex.id} className="hover:bg-surface-low/50">
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {ex.courseCode}
                        </span>
                        <p className="text-xs font-semibold text-ink">{ex.courseTitle}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-ink">
                        {editingExamId === ex.id ? (
                          <input
                            type="text"
                            value={examDate}
                            onChange={(e) => setExamDate(e.target.value)}
                            className="min-h-[34px] w-32 rounded border border-outline-variant bg-surface px-2 text-xs"
                          />
                        ) : (
                          ex.date
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-ink">
                        {editingExamId === ex.id ? (
                          <input
                            type="text"
                            value={examTime}
                            onChange={(e) => setExamTime(e.target.value)}
                            className="min-h-[34px] w-32 rounded border border-outline-variant bg-surface px-2 text-xs"
                          />
                        ) : (
                          ex.time
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink">
                        {editingExamId === ex.id ? (
                          <input
                            type="text"
                            value={examVenue}
                            onChange={(e) => setExamVenue(e.target.value)}
                            className="min-h-[34px] w-44 rounded border border-outline-variant bg-surface px-2 text-xs"
                          />
                        ) : (
                          ex.venue
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {editingExamId === ex.id ? (
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                const result = await updateExamSlot(ex.id, {
                                  date: examDate,
                                  time: examTime,
                                  venue: examVenue,
                                });
                                if (!result.ok) {
                                  setErrorBanner(result.error || 'Could not update exam timetable.');
                                  return;
                                }
                                setEditingExamId(null);
                                setStatusMessage(`Updated exam timetable for ${ex.courseCode}.`);
                              }}
                              className="min-h-[32px] rounded-md bg-primary px-3 text-xs font-semibold text-white"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingExamId(null)}
                              className="min-h-[32px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExamId(ex.id);
                              setExamDate(ex.date);
                              setExamTime(ex.time);
                              setExamVenue(ex.venue);
                            }}
                            className="min-h-[32px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            Edit Slot
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Course Examination Results Approval */}
          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="border-b border-outline-variant/60 px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                Submitted Examination Results Approval
              </h2>
              <p className="text-xs text-ink-variant">
                Approve lecturer-submitted examination results to lock them against further modification.
              </p>
            </div>
            <div className="divide-y divide-outline-variant/50">
              {courses.map((c) => {
                const st = courseResultStatuses[c.id] || 'Draft';
                return (
                  <div
                    key={`res-app-${c.id}`}
                    className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary">
                        {c.code} · {c.lecturerName}
                      </span>
                      <p className="text-sm font-semibold text-ink">{c.title}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge
                        label={st}
                        tone={
                          st === 'Approved' ? 'success' : st === 'Submitted' ? 'primary' : 'warning'
                        }
                      />
                      {st !== 'Approved' && (
                        <button
                          type="button"
                          onClick={async () => {
                            const result = await approveCourseResults(c.id);
                            if (!result.ok) {
                              setErrorBanner(result.error || 'Could not approve examination results.');
                              return;
                            }
                            setStatusMessage(
                              `Approved and locked examination results for ${c.code}.`
                            );
                          }}
                          className="min-h-[34px] rounded-md bg-tertiary px-3 text-xs font-semibold text-white hover:bg-tertiary-container"
                        >
                          Approve Results
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. TUITION & FEES TAB */}
      {activeTab === 'tuition' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Tuition & Student Fee Ledger
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Track student balances in FCFA and record registrar bursary clearances.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1 self-start sm:self-auto">
              {(['All', 'Paid', 'Pending', 'Overdue'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTuitionFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    tuitionFilter === st
                      ? 'bg-surface-lowest text-ink shadow-sm'
                      : 'text-ink-variant hover:text-ink'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5 text-right">Due</th>
                    <th className="px-4 py-3.5 text-right">Paid</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {filteredTuition.map((t) => (
                    <tr key={t.id} className="hover:bg-surface-low/50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{t.studentName}</p>
                        <p className="font-mono text-xs text-ink-variant">{t.studentId}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-variant">{t.department}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-ink">
                        {t.amountDue.toLocaleString()} FCFA
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-ink">
                        {t.amountPaid.toLocaleString()} FCFA
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          label={t.status}
                          tone={
                            t.status === 'Paid'
                              ? 'success'
                              : t.status === 'Pending'
                                ? 'warning'
                                : 'error'
                          }
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {t.status !== 'Paid' ? (
                          <button
                            type="button"
                            onClick={() => {
                              markTuitionPaid(t.id);
                              setStatusMessage(
                                `Marked ${t.studentName}'s ${t.term} balance as Paid.`
                              );
                            }}
                            className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                          >
                            Record Payment
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-ink-variant">Cleared</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 7. UNIVERSITY ANNOUNCEMENTS TAB */}
      {activeTab === 'broadcasts' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              University Announcements
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Publish, edit, or delete official announcements distributed across Student and Lecturer dashboards.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Publish Announcement
              </h2>

              {broadcastError && (
                <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                  {broadcastError}
                </div>
              )}

              <form onSubmit={handleBroadcast} noValidate className="mt-4 space-y-4">
                <div>
                  <label htmlFor="bc-title" className="mb-1.5 block text-xs font-semibold text-ink">
                    Headline
                  </label>
                  <input
                    id="bc-title"
                    type="text"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="e.g. ICT Midterm Timetable Released"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bc-aud" className="mb-1.5 block text-xs font-semibold text-ink">
                      Audience
                    </label>
                    <select
                      id="bc-aud"
                      value={broadcastAudience}
                      onChange={(e) => setBroadcastAudience(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      <option value="All Campus">All Campus</option>
                      <option value="Students">Students</option>
                      <option value="Faculty">Faculty</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bc-cat" className="mb-1.5 block text-xs font-semibold text-ink">
                      Category
                    </label>
                    <select
                      id="bc-cat"
                      value={broadcastCategory}
                      onChange={(e) =>
                        setBroadcastCategory(e.target.value as 'Academic' | 'Deadline' | 'Campus')
                      }
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      <option value="Campus">Campus</option>
                      <option value="Academic">Academic</option>
                      <option value="Deadline">Deadline</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="bc-body" className="mb-1.5 block text-xs font-semibold text-ink">
                    Message Body
                  </label>
                  <textarea
                    id="bc-body"
                    rows={4}
                    value={broadcastBody}
                    onChange={(e) => setBroadcastBody(e.target.value)}
                    placeholder="Write official notice details..."
                    className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-bright"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Publish Announcement</span>
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Published Feed ({announcements.length})
              </h2>
              <div className="divide-y divide-outline-variant/60">
                {announcements.map((a) => (
                  <article key={a.id} className="py-4 first:pt-0 last:pb-0">
                    {editingAnn?.id === a.id ? (
                      <form onSubmit={handleSaveEditedAnnouncement} noValidate className="space-y-3">
                        <input
                          type="text"
                          value={editAnnTitle}
                          onChange={(e) => setEditAnnTitle(e.target.value)}
                          className="min-h-[38px] w-full rounded border border-outline-variant bg-surface px-3 text-sm font-semibold text-ink"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={editAnnAudience}
                            onChange={(e) => setEditAnnAudience(e.target.value)}
                            className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                          >
                            <option value="All Campus">All Campus</option>
                            <option value="Students">Students</option>
                            <option value="Faculty">Faculty</option>
                          </select>
                          <select
                            value={editAnnCategory}
                            onChange={(e) =>
                              setEditAnnCategory(e.target.value as 'Academic' | 'Deadline' | 'Campus')
                            }
                            className="min-h-[36px] rounded border border-outline-variant bg-surface px-2.5 text-xs"
                          >
                            <option value="Campus">Campus</option>
                            <option value="Academic">Academic</option>
                            <option value="Deadline">Deadline</option>
                          </select>
                        </div>
                        <textarea
                          rows={3}
                          value={editAnnBody}
                          onChange={(e) => setEditAnnBody(e.target.value)}
                          className="w-full rounded border border-outline-variant bg-surface p-2.5 text-sm text-ink"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white"
                          >
                            Save Changes
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAnn(null)}
                            className="min-h-[34px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                              <span className="font-semibold text-primary">{a.audience}</span>
                              <span aria-hidden="true">·</span>
                              <span>{a.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{a.date}</span>
                            </div>
                            <h3 className="mt-1 text-sm font-semibold text-ink">{a.title}</h3>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAnn(a);
                                setEditAnnTitle(a.title);
                                setEditAnnBody(a.body);
                                setEditAnnAudience(a.audience);
                                setEditAnnCategory(a.category);
                              }}
                              className="min-h-[32px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAnn(a)}
                              aria-label={`Delete announcement ${a.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant text-ink-variant hover:border-error hover:text-error"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-variant">{a.body}</p>
                        <p className="mt-2 text-xs text-ink-variant">
                          Issued by {a.authorName} ({a.authorRole})
                        </p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 8. SYSTEM REPORTS TAB */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Institutional System Reports
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Generate student registration, lecturer workload, and department reports filtered by academic session.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter report by academic session"
                value={reportSession}
                onChange={(e) => setReportSession(e.target.value)}
                className="min-h-[40px] rounded-lg border border-outline-variant bg-surface-lowest px-3 text-xs font-semibold text-ink"
              >
                {academicSessions.map((ses) => (
                  <option key={ses.id} value={ses.name}>
                    Session: {ses.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleDownloadReportCsv}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-low p-1 w-fit">
            {[
              { id: 'students', label: 'Student Registration Report' },
              { id: 'lecturers', label: 'Lecturer Report' },
              { id: 'departments', label: 'Department Report' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setReportType(item.id as 'students' | 'lecturers' | 'departments')}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  reportType === item.id
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="border-b border-outline-variant/60 px-5 py-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink">
                {reportType === 'students'
                  ? `Student Registration Summary · ${reportSession}`
                  : reportType === 'lecturers'
                    ? `Lecturer Teaching Allocation · ${reportSession}`
                    : `Department Capacity & Enrollment · ${reportSession}`}
              </h2>
              <span className="font-mono text-xs text-ink-variant tabular-nums">
                {sessionCourses.length} session courses
              </span>
            </div>

            {reportType === 'students' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3">Student ID</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Department & Level</th>
                      <th className="px-4 py-3">Registered Courses ({reportSession})</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {sessionStudentsReport.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3 font-mono text-xs text-ink-variant tabular-nums">
                          {s.institutionalId}
                        </td>
                        <td className="px-4 py-3 font-semibold text-ink">{s.name}</td>
                        <td className="px-4 py-3 text-xs text-ink-variant">
                          {s.department} · {s.yearOrTenure}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-primary">
                          {s.termCourseCodes}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge
                            label={s.status}
                            tone={s.status === 'Active' ? 'success' : 'error'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'lecturers' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3">Staff ID</th>
                      <th className="px-4 py-3">Lecturer</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Assigned Sections ({reportSession})</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {sessionLecturersReport.map((l) => (
                      <tr key={l.id}>
                        <td className="px-5 py-3 font-mono text-xs text-ink-variant tabular-nums">
                          {l.institutionalId}
                        </td>
                        <td className="px-4 py-3 font-semibold text-ink">{l.name}</td>
                        <td className="px-4 py-3 text-xs text-ink-variant">{l.department}</td>
                        <td className="px-4 py-3 font-mono text-xs text-primary">
                          {l.assignedCodes}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <StatusBadge
                            label={l.status}
                            tone={l.status === 'Active' ? 'success' : 'error'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'departments' && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3">Code</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Head of Department</th>
                      <th className="px-4 py-3 text-right">Students</th>
                      <th className="px-4 py-3 text-right">Courses ({reportSession})</th>
                      <th className="px-5 py-3 text-right">Seats Enrolled</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {sessionDeptReport.map((d) => (
                      <tr key={d.id}>
                        <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">
                          {d.code}
                        </td>
                        <td className="px-4 py-3 font-semibold text-ink">{d.name}</td>
                        <td className="px-4 py-3 text-xs text-ink-variant">
                          {d.headOfDepartment}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {d.studentCount}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                          {d.courseCount}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                          {d.enrolled} / {d.capacity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. SYSTEM SETTINGS & AUDIT LOGS TAB */}
      {activeTab === 'settings' && (
        <div className="space-y-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              System Settings & Activity Audit Logs
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Configure institutional policy parameters and inspect immutable system activity records.
            </p>
          </div>

          <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
            <h2 className="font-display text-lg font-semibold text-ink">
              Institutional Policy Settings
            </h2>
            <p className="mt-1 text-xs text-ink-variant">
              Invalid configurations (e.g. negative tuition, credits above 40, or pass mark over 100%) are rejected.
            </p>

            {settingsError && (
                <div role="alert" className="mt-4 rounded-lg border border-error/40 bg-error-container px-3.5 py-2.5 text-xs font-medium text-error">
                {settingsError}
              </div>
            )}

            <form
              onSubmit={handleSaveSystemSettings}
              noValidate
              className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div>
                <label htmlFor="set-credits" className="mb-1.5 block text-xs font-semibold text-ink">
                  Max Course Load (Credits, 3–40)
                </label>
                <input
                  id="set-credits"
                  type="number"
                  value={maxCreditsInput}
                  onChange={(e) => setMaxCreditsInput(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="set-upload" className="mb-1.5 block text-xs font-semibold text-ink">
                  Max Material Upload Size (MB, 1–100)
                </label>
                <input
                  id="set-upload"
                  type="number"
                  value={maxUploadInput}
                  onChange={(e) => setMaxUploadInput(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="set-pass" className="mb-1.5 block text-xs font-semibold text-ink">
                  Pass Mark Threshold (%, 0–100)
                </label>
                <input
                  id="set-pass"
                  type="number"
                  value={passMarkInput}
                  onChange={(e) => setPassMarkInput(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="set-tuition" className="mb-1.5 block text-xs font-semibold text-ink">
                  Default Tuition Fee (FCFA)
                </label>
                <input
                  id="set-tuition"
                  type="number"
                  value={defaultTuitionInput}
                  onChange={(e) => setDefaultTuitionInput(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="set-domain" className="mb-1.5 block text-xs font-semibold text-ink">
                  Academic Email Domain
                </label>
                <input
                  id="set-domain"
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="min-h-[40px] w-full rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Save System Settings
                </button>
              </div>
            </form>
          </section>

          {/* System Activity Audit Logs */}
          <section className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="flex flex-col justify-between gap-3 border-b border-outline-variant/60 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    System Activity Audit Logs ({filteredAuditLogs.length})
                  </h2>
                  <p className="text-xs text-ink-variant">
                    Append-only security trail. Records are immutable and cannot be edited or deleted.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter audit logs by actor role"
                  value={auditRoleFilter}
                  onChange={(e) =>
                    setAuditRoleFilter(e.target.value as 'all' | 'admin' | 'lecturer' | 'student')
                  }
                  className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 text-xs font-medium text-ink"
                >
                  <option value="all">All Roles</option>
                  <option value="admin">Admin</option>
                  <option value="lecturer">Lecturer</option>
                  <option value="student">Student</option>
                </select>
                <input
                  type="search"
                  value={auditUserFilter}
                  onChange={(e) => setAuditUserFilter(e.target.value)}
                  placeholder="Filter by user or action..."
                  className="min-h-[38px] w-56 rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                />
              </div>
            </div>

            {auditTamperAlert && (
              <div className="border-b border-error/40 bg-error-container px-5 py-3 text-xs font-semibold text-error">
                {auditTamperAlert}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/50">
                  {filteredAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-low/50">
                      <td className="px-5 py-3 font-mono text-xs text-ink-variant tabular-nums">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-ink">{log.actorName}</span>{' '}
                        <span className="font-mono text-xs text-ink-variant">({log.actorRole})</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-xs text-ink">{log.target}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAuditTamperAlert(null);
                            setSelectedAudit(log);
                          }}
                          className="min-h-[32px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* MODAL: Register Student or Lecturer */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                Register New {memberRole}
              </h2>
              <button
                type="button"
                onClick={() => setShowMemberModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {memberFormError && (
              <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {memberFormError}
              </div>
            )}
            <form onSubmit={handleAddMember} noValidate className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Role</label>
                <select
                  value={memberRole}
                  onChange={(e) => {
                    const nextRole = e.target.value as 'Student' | 'Lecturer';
                    setMemberRole(nextRole);
                    setMemberProgram(
                      nextRole === 'Student' ? 'B.Sc. Computer Science' : 'Lecturer'
                    );
                    setMemberLevelOrTenure(nextRole === 'Student' ? 'Year 1' : '1 yr tenure');
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  <option value="Student">Student</option>
                  <option value="Lecturer">Lecturer</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Full Name</label>
                <input
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Brice Fotso"
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">
                  Institutional Email
                </label>
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder={`name@${settings.academicEmailDomain}`}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Department</label>
                <select
                  value={memberDept}
                  onChange={(e) => setMemberDept(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    {memberRole === 'Student' ? 'Program' : 'Academic Rank'}
                  </label>
                  <input
                    type="text"
                    value={memberProgram}
                    onChange={(e) => setMemberProgram(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">
                    {memberRole === 'Student' ? 'Academic Level' : 'Tenure'}
                  </label>
                  <input
                    type="text"
                    value={memberLevelOrTenure}
                    onChange={(e) => setMemberLevelOrTenure(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Register {memberRole}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Student or Lecturer */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                Edit {editingMember.role} ({editingMember.institutionalId})
              </h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                aria-label="Close modal"
                className="rounded-md p-1 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {editMemberError && (
              <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {editMemberError}
              </div>
            )}
            <form onSubmit={handleSaveEditMember} noValidate className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Full Name</label>
                <input
                  type="text"
                  value={editMemberName}
                  onChange={(e) => setEditMemberName(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Email</label>
                <input
                  type="email"
                  value={editMemberEmail}
                  readOnly
                  aria-describedby="edit-member-email-note"
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface-low px-3 text-sm text-ink-variant"
                />
                <p id="edit-member-email-note" className="mt-1 text-[11px] text-ink-variant">
                  Login email changes are not supported by the local backend.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Department</label>
                <select
                  value={editMemberDept}
                  onChange={(e) => setEditMemberDept(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Program / Rank</label>
                  <input
                    type="text"
                    value={editMemberProgram}
                    onChange={(e) => setEditMemberProgram(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink">Level / Tenure</label>
                  <input
                    type="text"
                    value={editMemberYear}
                    onChange={(e) => setEditMemberYear(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Confirm Deactivate Member */}
      {confirmDeactivateMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <h2 className="font-display text-lg font-semibold text-ink">
              Confirm Account Deactivation
            </h2>
            <p className="mt-2 text-sm text-ink-variant">
              Deactivating <strong className="text-ink">{confirmDeactivateMember.name}</strong> ({confirmDeactivateMember.institutionalId}) will block them from signing into the {confirmDeactivateMember.role} Portal until reactivated.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeactivateMember(null)}
                className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const result = await updateMemberStatus(confirmDeactivateMember.id, 'Deactivated');
                  if (!result.ok) {
                    setErrorBanner(result.error || 'Could not deactivate account.');
                    return;
                  }
                  clearFeedback();
                  setStatusMessage(
                    `Deactivated ${confirmDeactivateMember.name} (${confirmDeactivateMember.institutionalId}). Login access revoked.`
                  );
                  setConfirmDeactivateMember(null);
                }}
                className="min-h-[40px] rounded-lg bg-error px-4 text-xs font-semibold text-white"
              >
                Confirm Deactivation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Confirm Delete Member */}
      {confirmDeleteMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <h2 className="font-display text-lg font-semibold text-ink">
              Confirm Permanent Record Deletion
            </h2>
            <p className="mt-2 text-sm text-ink-variant">
              Deleting <strong className="text-ink">{confirmDeleteMember.name}</strong> ({confirmDeleteMember.institutionalId}) permanently removes their directory, login, and active ledger entry in accordance with the Group 10 Academy Data Retention Policy.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  removeMember(confirmDeleteMember.id);
                  clearFeedback();
                  setStatusMessage(
                    `Deleted ${confirmDeleteMember.name} (${confirmDeleteMember.institutionalId}) per data retention policy.`
                  );
                  setConfirmDeleteMember(null);
                }}
                className="min-h-[40px] rounded-lg bg-error px-4 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Create New Course */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                Create & Schedule Course
              </h2>
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {courseError && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{courseError}</span>
              </div>
            )}

            <form onSubmit={handleAddCourse} noValidate className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Course Code</label>
                <input
                  type="text"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g. CSC301 or ICT 410"
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={courseCredits}
                  onChange={(e) => setCourseCredits(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-ink">Course Title</label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Cloud Native Security & DevSecOps"
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Department</label>
                <select
                  value={courseDept}
                  onChange={(e) => setCourseDept(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Lecturer</label>
                <select
                  value={courseLecturer}
                  onChange={(e) => setCourseLecturer(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {activeLecturers.map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Schedule Slot</label>
                <input
                  type="text"
                  value={courseSchedule}
                  onChange={(e) => setCourseSchedule(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Room</label>
                <input
                  type="text"
                  value={courseRoom}
                  onChange={(e) => setCourseRoom(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Academic Level</label>
                <select
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {academicLevels.map((lvl) => (
                    <option key={lvl.id} value={`${lvl.code} Level · ${lvl.label}`}>
                      {lvl.code} Level · {lvl.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Seat Capacity</label>
                <input
                  type="number"
                  min={5}
                  max={250}
                  value={courseCapacity}
                  onChange={(e) => setCourseCapacity(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Edit Course */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                Edit Course ({editingCourse.code})
              </h2>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                aria-label="Close modal"
                className="rounded-md p-1 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {editCourseError && (
              <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {editCourseError}
              </div>
            )}
            <form onSubmit={handleSaveCourseEdit} noValidate className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-ink">Course Title</label>
                <input
                  type="text"
                  value={editCourseTitle}
                  onChange={(e) => setEditCourseTitle(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Department</label>
                <select
                  value={editCourseDept}
                  onChange={(e) => setEditCourseDept(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={editCourseCredits}
                  onChange={(e) => setEditCourseCredits(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Schedule</label>
                <input
                  type="text"
                  value={editCourseSchedule}
                  onChange={(e) => setEditCourseSchedule(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Room</label>
                <input
                  type="text"
                  value={editCourseRoom}
                  onChange={(e) => setEditCourseRoom(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Level</label>
                <input
                  type="text"
                  value={editCourseLevel}
                  onChange={(e) => setEditCourseLevel(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink">Capacity</label>
                <input
                  type="number"
                  value={editCourseCapacity}
                  onChange={(e) => setEditCourseCapacity(e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Save Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Confirm Delete Course */}
      {confirmDeleteCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <h2 className="font-display text-lg font-semibold text-ink">
              Delete Course ({confirmDeleteCourse.code})
            </h2>
            <p className="mt-2 text-sm text-ink-variant">
              Confirm deletion of <strong className="text-ink">{confirmDeleteCourse.title}</strong>. Courses with active student registrations cannot be removed.
            </p>
            {deleteCourseError && (
              <div className="mt-3 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {deleteCourseError}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteCourse(null);
                  setDeleteCourseError(null);
                }}
                className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = deleteCourse(confirmDeleteCourse.id);
                  if (!res.ok) {
                    setDeleteCourseError(res.error || 'Cannot delete course.');
                    return;
                  }
                  clearFeedback();
                  setStatusMessage(`Deleted course ${confirmDeleteCourse.code}.`);
                  setConfirmDeleteCourse(null);
                }}
                className="min-h-[40px] rounded-lg bg-error px-4 text-xs font-semibold text-white"
              >
                Confirm Delete Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Confirm Delete Announcement */}
      {confirmDeleteAnn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <h2 className="font-display text-lg font-semibold text-ink">
              Confirm Announcement Deletion
            </h2>
            <p className="mt-2 text-sm text-ink-variant">
              Remove <strong className="text-ink">&ldquo;{confirmDeleteAnn.title}&rdquo;</strong> from the Student and Lecturer feeds?
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteAnn(null)}
                className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteAnnouncement(confirmDeleteAnn.id);
                  clearFeedback();
                  setStatusMessage(`Deleted announcement "${confirmDeleteAnn.title}".`);
                  setConfirmDeleteAnn(null);
                }}
                className="min-h-[40px] rounded-lg bg-error px-4 text-xs font-semibold text-white"
              >
                Delete Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Inspect Immutable Audit Log Entry */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-ink">
                Audit Activity Record
              </h2>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                aria-label="Close modal"
                className="rounded-md p-1 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <span className="text-xs text-ink-variant">Timestamp</span>
                <span className="font-mono text-xs text-ink tabular-nums">{selectedAudit.timestamp}</span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <span className="text-xs text-ink-variant">Actor</span>
                <span className="text-xs font-semibold text-ink">
                  {selectedAudit.actorName} ({selectedAudit.actorRole})
                </span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <span className="text-xs text-ink-variant">Action</span>
                <span className="font-mono text-xs font-semibold text-primary">{selectedAudit.action}</span>
              </div>
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <span className="text-xs text-ink-variant">Target</span>
                <span className="text-xs font-medium text-ink">{selectedAudit.target}</span>
              </div>
              <div>
                <p className="text-xs text-ink-variant">Details</p>
                <p className="mt-1 rounded-lg bg-surface-low p-3 text-xs leading-relaxed text-ink">
                  {selectedAudit.details}
                </p>
              </div>
            </div>

            {auditTamperAlert && (
              <div className="mt-4 rounded-lg border border-error/40 bg-error-container px-3 py-2 text-xs font-medium text-error">
                {auditTamperAlert}
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setAuditTamperAlert(
                    'Access denied: audit logs are cryptographically immutable and cannot be modified or deleted by any account.'
                  )
                }
                className="min-h-[38px] rounded-lg border border-outline-variant px-3 text-xs font-semibold text-error hover:bg-error-container"
              >
                Attempt Modify / Delete Log
              </button>
              <button
                type="button"
                onClick={() => setSelectedAudit(null)}
                className="min-h-[38px] rounded-lg bg-primary px-4 text-xs font-semibold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
