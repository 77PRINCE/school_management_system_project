'use client';

import React, { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  FileSpreadsheet,
  FolderOpen,
  LayoutDashboard,
  Lock,
  Megaphone,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import { PortalShell, NavItem } from './PortalShell';
import { StatusBadge } from './StatusBadge';
import { useSchool } from '@/lib/school-store';
import { STUDENT_ACCOUNTS } from '@/lib/school-data';
import { Assignment, AttendanceStatus, Course, CourseMaterial, LecturerMessage } from '@/lib/school-types';

type LecturerTab =
  | 'overview'
  | 'courses'
  | 'attendance'
  | 'marks'
  | 'assignments'
  | 'materials'
  | 'exams'
  | 'communication'
  | 'profile';

export function LecturerPortal() {
  const {
    currentUser,
    courses,
    studentCourseIdsByStudent,
    directory,
    assignments,
    attendance,
    submittedAttendanceSessions,
    courseMarks,
    courseResultStatuses,
    announcements,
    exams,
    materials,
    lecturerProfiles,
    lecturerMessages,
    settings,
    submitCourseAttendance,
    saveStudentMark,
    calculateCourseGrades,
    submitCourseResults,
    uploadCourseMaterial,
    deleteCourseMaterial,
    createAssignment,
    updateAssignmentDetails,
    deleteAssignmentItem,
    gradeAssignment,
    publishAnnouncement,
    replyToStudentMessage,
    updateLecturerProfile,
    changePassword,
    expireSession,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<LecturerTab>('overview');
  const [banner, setBanner] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const myCourses = useMemo(
    () =>
      courses.filter(
        (c) => c.lecturerId === currentUser?.id || c.lecturerName === (currentUser?.name || '')
      ),
    [courses, currentUser?.id, currentUser?.name]
  );

  const unassignedCourses = useMemo(
    () =>
      courses.filter(
        (c) => c.lecturerId !== currentUser?.id && c.lecturerName !== (currentUser?.name || '')
      ),
    [courses, currentUser?.id, currentUser?.name]
  );

  const [selectedCourseId, setSelectedCourseId] = useState<string>('cs-301');
  const resolvedCourseId = useMemo(() => {
    if (myCourses.some((c) => c.id === selectedCourseId)) return selectedCourseId;
    return myCourses[0]?.id || '';
  }, [myCourses, selectedCourseId]);

  const activeCourse = useMemo(
    () => myCourses.find((c) => c.id === resolvedCourseId) || null,
    [myCourses, resolvedCourseId]
  );

  const myCourseCodes = useMemo(() => new Set(myCourses.map((c) => c.code)), [myCourses]);
  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);

  // All students enrolled in a given course
  const getEnrolledStudentsForCourse = useCallback(
    (courseId: string) => {
      const enrolledIds = Object.entries(studentCourseIdsByStudent)
        .filter(([, cIds]) => cIds.includes(courseId))
        .map(([stuId]) => stuId);
      return enrolledIds.map((id) => {
        const dir = directory.find((d) => d.id === id);
        const acct = STUDENT_ACCOUNTS.find((s) => s.id === id);
        return {
          id,
          institutionalId: dir?.institutionalId || acct?.institutionalId || id,
          name: dir?.name || acct?.name || id,
          email: dir?.email || acct?.email || `${id}@group10academy.edu`,
          department: dir?.department || acct?.department || 'Computer Science',
          program: dir?.programOrTitle || acct?.titleOrProgram || 'B.Sc. Computer Science',
          yearLevel: dir?.yearOrTenure || `Year ${acct?.yearLevel || 3}`,
          status: dir?.status || 'Active',
        };
      });
    },
    [studentCourseIdsByStudent, directory]
  );

  // Courses & Roster state
  const [inspectCourse, setInspectCourse] = useState<Course | null>(null);
  const [rosterSearch, setRosterSearch] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<
    ReturnType<typeof getEnrolledStudentsForCourse>[number] | null
  >(null);

  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState('2026-11-16');
  const [attendanceMode, setAttendanceMode] = useState<'new' | 'update'>('new');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AttendanceStatus | ''>>({});
  const [attendanceView, setAttendanceView] = useState<'record' | 'history'>('record');
  const [historyStudentId, setHistoryStudentId] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('2026-11-01');
  const [dateTo, setDateTo] = useState('2026-11-30');

  // Marks & Performance state
  const [markDrafts, setMarkDrafts] = useState<Record<string, { ca: string; exam: string }>>({});
  const [markValidationError, setMarkValidationError] = useState<string | null>(null);
  const [perfFilterMode, setPerfFilterMode] = useState<'all' | 'low'>('all');
  const [lowThreshold, setLowThreshold] = useState<number>(75);
  const [unregTestStudentId, setUnregTestStudentId] = useState<string>('stu-0435');
  const [unregTestCa, setUnregTestCa] = useState<string>('80');
  const [unregTestExam, setUnregTestExam] = useState<string>('82');

  // Assignments & Submissions state
  const [asgCourseId, setAsgCourseId] = useState<string>('cs-301');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDueDate, setAsgDueDate] = useState('Nov 29, 2026 · 23:59');
  const [asgWeight, setAsgWeight] = useState('15%');
  const [asgDesc, setAsgDesc] = useState('');
  const [editingAsg, setEditingAsg] = useState<Assignment | null>(null);
  const [confirmDeleteAsgId, setConfirmDeleteAsgId] = useState<string | null>(null);
  const [gradingFilter, setGradingFilter] = useState<'Submitted' | 'Late' | 'Graded' | 'All'>(
    'Submitted'
  );
  const [gradingItem, setGradingItem] = useState<Assignment | null>(null);
  const [scoreInput, setScoreInput] = useState('90');
  const [feedbackInput, setFeedbackInput] = useState('');
  const [gradeModalError, setGradeModalError] = useState<string | null>(null);

  // Materials state
  const [matFilterCourseId, setMatFilterCourseId] = useState<string>('all');
  const [uploadCourseId, setUploadCourseId] = useState<string>('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState<CourseMaterial['type']>('Lecture Notes');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileBytes, setUploadFileBytes] = useState<number>(0);
  const [uploadPreview, setUploadPreview] = useState('');
  const [confirmDeleteMatId, setConfirmDeleteMatId] = useState<string | null>(null);

  // Communication state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeAudience, setNoticeAudience] = useState('CS 301');
  const [noticeCategory, setNoticeCategory] = useState<'Academic' | 'Deadline' | 'Campus'>('Academic');
  const [noticeBody, setNoticeBody] = useState('');
  const [replyingMsg, setReplyingMsg] = useState<LecturerMessage | null>(null);
  const [replyText, setReplyText] = useState('');

  // Profile & Security state
  const activeLecturerId = currentUser?.id || 'fac-1084';
  const activeProfile = useMemo(
    () =>
      lecturerProfiles[activeLecturerId] || {
        lecturerId: activeLecturerId,
        staffId: currentUser?.institutionalId || 'FAC-1084',
        fullName: currentUser?.name || 'Dr. Julian Vance',
        email: currentUser?.email || 'j.vance@group10academy.edu',
        phone: '+237 678 214 509',
        officeLocation: 'ICT Building · Office 304B',
        department: currentUser?.department || 'Computer Science',
        academicRank: currentUser?.titleOrProgram || 'Associate Professor',
        specialization: 'Computer Science & ICT Systems',
      },
    [
      lecturerProfiles,
      activeLecturerId,
      currentUser?.institutionalId,
      currentUser?.name,
      currentUser?.email,
      currentUser?.department,
      currentUser?.titleOrProgram,
    ]
  );

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState(activeProfile.fullName);
  const [editPhone, setEditPhone] = useState(activeProfile.phone);
  const [editOffice, setEditOffice] = useState(activeProfile.officeLocation);
  const [editSpec, setEditSpec] = useState(activeProfile.specialization);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);

  // Derived data
  const totalEnrolledUnique = useMemo(() => {
    const ids = new Set<string>();
    Object.entries(studentCourseIdsByStudent).forEach(([stuId, cIds]) => {
      if (cIds.some((cid) => myCourseIds.has(cid))) {
        ids.add(stuId);
      }
    });
    return ids.size;
  }, [studentCourseIdsByStudent, myCourseIds]);

  const myAssignments = useMemo(
    () => assignments.filter((a) => myCourseCodes.has(a.courseCode)),
    [assignments, myCourseCodes]
  );

  const uniqueAssignmentTemplates = useMemo(() => {
    const seen = new Map<string, Assignment>();
    myAssignments.forEach((a) => {
      const key = `${a.courseId}::${a.title}`;
      if (!seen.has(key)) seen.set(key, a);
    });
    return Array.from(seen.values());
  }, [myAssignments]);

  const pendingSubmissions = useMemo(
    () => myAssignments.filter((a) => a.status === 'Submitted'),
    [myAssignments]
  );

  const filteredGradingQueue = useMemo(() => {
    if (gradingFilter === 'All') return myAssignments.filter((a) => a.status !== 'Due Soon');
    if (gradingFilter === 'Late') {
      return myAssignments.filter((a) => a.status !== 'Due Soon' && a.isLate);
    }
    return myAssignments.filter((a) => a.status === gradingFilter);
  }, [myAssignments, gradingFilter]);

  const myUpcomingExams = useMemo(
    () => exams.filter((e) => myCourseIds.has(e.courseId)),
    [exams, myCourseIds]
  );

  const activeRoster = useMemo(
    () => (resolvedCourseId ? getEnrolledStudentsForCourse(resolvedCourseId) : []),
    [resolvedCourseId, getEnrolledStudentsForCourse]
  );

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return activeRoster;
    return activeRoster.filter(
      (s) =>
        s.institutionalId.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [activeRoster, rosterSearch]);

  const sessionKey = `${resolvedCourseId}::${attendanceDate}`;
  const isSessionAlreadyRecorded = submittedAttendanceSessions.includes(sessionKey);

  const getEffectiveDraftStatus = (studentId: string): AttendanceStatus | '' => {
    const key = `${sessionKey}::${studentId}`;
    if (Object.prototype.hasOwnProperty.call(draftStatuses, key)) {
      return draftStatuses[key];
    }
    const existing = attendance.find(
      (a) => a.courseId === resolvedCourseId && a.studentId === studentId && a.date === attendanceDate
    );
    return existing ? existing.status : '';
  };

  const setStudentDraftStatus = (studentId: string, status: AttendanceStatus | '') => {
    const key = `${sessionKey}::${studentId}`;
    setDraftStatuses((prev) => ({ ...prev, [key]: status }));
  };

  const courseAttendanceHistory = useMemo(() => {
    return attendance.filter((a) => {
      if (a.courseId !== resolvedCourseId) return false;
      if (historyStudentId !== 'all' && a.studentId !== historyStudentId) return false;
      if (dateFrom && a.date < dateFrom) return false;
      if (dateTo && a.date > dateTo) return false;
      return true;
    });
  }, [attendance, resolvedCourseId, historyStudentId, dateFrom, dateTo]);

  const studentAttendancePercentages = useMemo(() => {
    return activeRoster.map((stu) => {
      const records = attendance.filter(
        (a) =>
          a.courseId === resolvedCourseId &&
          a.studentId === stu.id &&
          (!dateFrom || a.date >= dateFrom) &&
          (!dateTo || a.date <= dateTo)
      );
      const attended = records.filter((r) => r.status === 'Present' || r.status === 'Late').length;
      const pct = records.length > 0 ? Math.round((attended / records.length) * 100) : 0;
      return {
        ...stu,
        totalSessions: records.length,
        attendedSessions: attended,
        percentage: pct,
      };
    });
  }, [activeRoster, attendance, resolvedCourseId, dateFrom, dateTo]);

  const overallAttendanceRate = useMemo(() => {
    const myAtt = attendance.filter((a) => myCourseIds.has(a.courseId));
    if (myAtt.length === 0) return '0.0%';
    const presentCount = myAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length;
    return `${((presentCount / myAtt.length) * 100).toFixed(1)}%`;
  }, [attendance, myCourseIds]);

  const activeCourseMarks = useMemo(() => {
    return activeRoster.map((stu) => {
      const existing = courseMarks.find(
        (m) => m.courseId === resolvedCourseId && m.studentId === stu.id
      );
      return (
        existing || {
          id: `mk-${resolvedCourseId}-${stu.id}`,
          courseId: resolvedCourseId,
          courseCode: activeCourse?.code || '',
          studentId: stu.id,
          studentName: stu.name,
          institutionalId: stu.institutionalId,
          caScore: null,
          examScore: null,
          totalScore: null,
          letterGrade: null,
          gradePoints: null,
        }
      );
    });
  }, [activeRoster, courseMarks, resolvedCourseId, activeCourse?.code]);

  const filteredCourseMarks = useMemo(() => {
    if (perfFilterMode === 'all') return activeCourseMarks;
    return activeCourseMarks.filter(
      (m) => m.totalScore !== null && m.totalScore < lowThreshold
    );
  }, [activeCourseMarks, perfFilterMode, lowThreshold]);

  const coursePerformanceStats = useMemo(() => {
    const scores = activeCourseMarks
      .map((m) => m.totalScore)
      .filter((s): s is number => s !== null);
    if (scores.length === 0) {
      return { avg: '—', highest: '—', lowest: '—', atRiskCount: 0 };
    }
    const sum = scores.reduce((acc, s) => acc + s, 0);
    const avg = (sum / scores.length).toFixed(1);
    const highest = Math.max(...scores).toFixed(1);
    const lowest = Math.min(...scores).toFixed(1);
    const atRiskCount = scores.filter((s) => s < lowThreshold).length;
    return { avg, highest, lowest, atRiskCount };
  }, [activeCourseMarks, lowThreshold]);

  const myUploadedMaterials = useMemo(() => {
    const mine = materials.filter((m) => myCourseIds.has(m.courseId));
    if (matFilterCourseId === 'all') return mine;
    return mine.filter((m) => m.courseId === matFilterCourseId);
  }, [materials, myCourseIds, matFilterCourseId]);

  const myMessages = useMemo(
    () =>
      lecturerMessages.filter(
        (m) => m.lecturerId === activeLecturerId || myCourseIds.has(m.courseId)
      ),
    [lecturerMessages, activeLecturerId, myCourseIds]
  );

  const unrepliedCount = useMemo(
    () => myMessages.filter((m) => !m.replyText).length,
    [myMessages]
  );

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Teaching Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'Assigned Courses', icon: BookOpen },
    { id: 'attendance', label: 'Attendance & Records', icon: ClipboardCheck },
    { id: 'marks', label: 'Marks & Performance', icon: BarChart3 },
    {
      id: 'assignments',
      label: 'Assignments & Grading',
      icon: FileSpreadsheet,
      badgeCount: pendingSubmissions.length,
    },
    { id: 'materials', label: 'Course Materials', icon: FolderOpen },
    { id: 'exams', label: 'Exam Timetable', icon: Calendar },
    {
      id: 'communication',
      label: 'Notices & Messages',
      icon: Megaphone,
      badgeCount: unrepliedCount,
    },
    { id: 'profile', label: 'Profile & Access', icon: User },
  ];

  // Handlers
  const handleSubmitAttendanceSession = async () => {
    if (!resolvedCourseId) {
      setBanner({ tone: 'error', text: 'No assigned course selected.' });
      return;
    }
    const payload = activeRoster.map((stu) => ({
      studentId: stu.id,
      status: getEffectiveDraftStatus(stu.id),
    }));
    const res = await submitCourseAttendance(resolvedCourseId, attendanceDate, payload, attendanceMode);
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Could not save attendance.' });
      return;
    }
    setBanner({
      tone: 'success',
      text:
        attendanceMode === 'update'
          ? `Updated attendance records for ${activeCourse?.code} (${attendanceDate}).`
          : `Saved attendance session for ${activeCourse?.code} (${attendanceDate}).`,
    });
  };

  const handleMarkAllPresentDraft = () => {
    if (!resolvedCourseId || activeRoster.length === 0) return;
    const updates: Record<string, AttendanceStatus> = {};
    activeRoster.forEach((stu) => {
      updates[`${sessionKey}::${stu.id}`] = 'Present';
    });
    setDraftStatuses((prev) => ({ ...prev, ...updates }));
  };

  const handleResetDraftUnmarked = () => {
    if (!resolvedCourseId || activeRoster.length === 0) return;
    const updates: Record<string, AttendanceStatus | ''> = {};
    activeRoster.forEach((stu) => {
      updates[`${sessionKey}::${stu.id}`] = '';
    });
    setDraftStatuses((prev) => ({ ...prev, ...updates }));
  };

  const handleSaveMarkRow = async (studentId: string, existingCa: number | null, existingExam: number | null) => {
    setMarkValidationError(null);
    const key = `${resolvedCourseId}::${studentId}`;
    const draft = markDrafts[key];
    const caVal = draft ? draft.ca : existingCa !== null ? String(existingCa) : '';
    const examVal = draft ? draft.exam : existingExam !== null ? String(existingExam) : '';

    const res = await saveStudentMark(resolvedCourseId, studentId, caVal, examVal);
    if (!res.ok) {
      setMarkValidationError(res.error || 'Unable to save marks.');
      setBanner({ tone: 'error', text: res.error || 'Unable to save marks.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Saved and calculated grade for ${activeCourse?.code}.`,
    });
  };

  const handleCalculateAllGrades = async () => {
    setMarkValidationError(null);
    const res = await calculateCourseGrades(resolvedCourseId);
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Unable to calculate grades.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Loaded ${res.count || 0} backend-calculated grade record(s) for ${activeCourse?.code}.`,
    });
  };

  const handleSubmitFinalResults = async () => {
    setMarkValidationError(null);
    const res = await submitCourseResults(resolvedCourseId);
    if (!res.ok) {
      setMarkValidationError(res.error || 'Could not submit examination results.');
      setBanner({ tone: 'error', text: res.error || 'Could not submit examination results.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Submitted final examination results for ${activeCourse?.code}. An administrator can now approve them.`,
    });
  };

  const handleCreateOrUpdateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAsg) {
      const res = updateAssignmentDetails(editingAsg.id, {
        title: asgTitle,
        dueDate: asgDueDate,
        weight: asgWeight,
        description: asgDesc,
      });
      if (!res.ok) {
        setBanner({ tone: 'error', text: res.error || 'Could not update assignment.' });
        return;
      }
      setBanner({ tone: 'success', text: `Updated assignment "${asgTitle.trim()}".` });
      setEditingAsg(null);
      setAsgTitle('');
      setAsgDesc('');
      return;
    }

    const targetCid = myCourses.some((c) => c.id === asgCourseId) ? asgCourseId : resolvedCourseId;
    const res = createAssignment({
      courseId: targetCid,
      title: asgTitle,
      dueDate: asgDueDate,
      weight: asgWeight,
      description: asgDesc,
    });
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Could not create assignment.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Published "${asgTitle.trim()}" to enrolled students.`,
    });
    setAsgTitle('');
    setAsgDesc('');
  };

  const handlePublishGrade = (e: React.FormEvent) => {
    e.preventDefault();
    setGradeModalError(null);
    if (!gradingItem) return;
    if (scoreInput.trim() === '') {
      setGradeModalError('Please enter a numeric score between 0 and 100.');
      return;
    }
    const numeric = Number(scoreInput);
    const res = gradeAssignment(gradingItem.id, numeric, feedbackInput);
    if (!res.ok) {
      setGradeModalError(res.error || 'Invalid score.');
      return;
    }
    setBanner({
      tone: 'success',
      text: `Published grade (${numeric}/100) for ${gradingItem.studentName} in ${gradingItem.courseCode}.`,
    });
    setGradingItem(null);
    setFeedbackInput('');
  };

  const handleUploadMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const res = uploadCourseMaterial({
      courseId: uploadCourseId,
      title: uploadTitle,
      type: uploadType,
      fileName: uploadFileName,
      sizeBytes: uploadFileBytes || 450 * 1024,
      contentPreview: uploadPreview,
    });
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Upload rejected.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Uploaded "${uploadTitle.trim()}" — now available to enrolled students.`,
    });
    setUploadTitle('');
    setUploadFileName('');
    setUploadFileBytes(0);
    setUploadPreview('');
  };

  const handlePublishNotice = (e: React.FormEvent) => {
    e.preventDefault();
    const res = publishAnnouncement({
      title: noticeTitle,
      body: noticeBody,
      authorName: currentUser?.name || 'Dr. Julian Vance',
      authorRole: currentUser?.titleOrProgram || 'Associate Professor',
      audience: noticeAudience,
      category: noticeCategory,
    });
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Could not publish announcement.' });
      return;
    }
    setNoticeTitle('');
    setNoticeBody('');
    setBanner({ tone: 'success', text: `Announcement delivered to ${noticeAudience} students.` });
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingMsg) return;
    const res = replyToStudentMessage(replyingMsg.id, replyText);
    if (!res.ok) {
      setBanner({ tone: 'error', text: res.error || 'Reply cannot be empty.' });
      return;
    }
    setBanner({
      tone: 'success',
      text: `Sent reply to ${replyingMsg.studentName} (${replyingMsg.courseCode}).`,
    });
    setReplyingMsg(null);
    setReplyText('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const res = updateLecturerProfile(activeLecturerId, {
      fullName: editFullName,
      phone: editPhone,
      officeLocation: editOffice,
      specialization: editSpec,
    });
    if (!res.ok) {
      setProfileError(res.error || 'Invalid profile update.');
      return;
    }
    setIsEditingProfile(false);
    setBanner({ tone: 'success', text: 'Lecturer profile updated successfully.' });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    const res = changePassword(currPwd, newPwd, confirmPwd);
    if (!res.ok) {
      setPwdError(res.error || 'Could not change password.');
      return;
    }
    setCurrPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setBanner({
      tone: 'success',
      text: 'Password updated successfully. Use your new password on next sign-in.',
    });
  };

  return (
    <PortalShell
      requiredRole="lecturer"
      portalSubtitle={`${currentUser?.titleOrProgram || 'Faculty'} · ${currentUser?.institutionalId || ''}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => {
        setActiveTab(id as LecturerTab);
        setBanner(null);
      }}
    >
      {banner && (
        <div
          role="alert"
          className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm font-medium ${
            banner.tone === 'success'
              ? 'border-[#b7e4d1] bg-[#e6f6ef] text-[#006242]'
              : 'border-[#f4b8b2] bg-error-container/60 text-error'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Faculty Workspace · {currentUser?.name}
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Department of {currentUser?.department} · Semester 1
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('attendance')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low whitespace-nowrap"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                <span>Take Attendance</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('marks')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright whitespace-nowrap"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>Marks & Grades</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Assigned Sections</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {myCourses.length}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Semester 1 teaching load</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Total Students</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {totalEnrolledUnique}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Enrolled across active rosters</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Awaiting Grading</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {pendingSubmissions.length}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Student submissions ready</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Cohort Attendance</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {overallAttendanceRate}
              </p>
              <p className="mt-1 text-xs font-medium text-tertiary">Recorded class participation</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Assigned Courses */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Assigned Courses & Lecture Halls
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Inspect Rosters
                </button>
              </div>
              {myCourses.length === 0 ? (
                <div className="rounded-lg border border-dashed border-outline-variant p-6 text-center">
                  <BookOpen className="mx-auto h-7 w-7 text-outline" />
                  <p className="mt-2 text-sm font-semibold text-ink">No courses assigned yet</p>
                  <p className="mt-1 text-xs text-ink-variant">
                    Contact the Office of the Registrar to receive Semester 1 section assignments.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {myCourses.map((course) => {
                    const rosterCount = getEnrolledStudentsForCourse(course.id).length;
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col justify-between rounded-lg border border-outline-variant/70 bg-surface p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {course.code}
                            </span>
                            <span className="font-mono text-xs text-ink-variant tabular-nums">
                              {rosterCount} roster · {course.enrolled}/{course.capacity} seats
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
                            {course.title}
                          </h3>
                          <p className="mt-2 text-xs text-ink-variant">{course.schedule}</p>
                          <p className="text-xs text-ink-variant">{course.room}</p>
                        </div>

                        <div className="mt-4 flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(course.id);
                              setActiveTab('attendance');
                            }}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Register</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(course.id);
                              setInspectCourse(course);
                              setActiveTab('courses');
                            }}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white"
                          >
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Details</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Upcoming Examinations Preview */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Upcoming Examinations
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('exams')}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Full Schedule
                </button>
              </div>
              {!settings.examTimetablePublished ? (
                <div className="rounded-lg border border-dashed border-outline-variant p-6 text-center">
                  <Calendar className="mx-auto h-6 w-6 text-outline" />
                  <p className="mt-2 text-xs font-semibold text-ink">
                    Examination timetable unavailable
                  </p>
                  <p className="mt-1 text-xs text-ink-variant">
                    Awaiting publication by the Office of the Registrar.
                  </p>
                </div>
              ) : myUpcomingExams.length === 0 ? (
                <p className="text-sm text-ink-variant">
                  No examinations scheduled for your assigned courses.
                </p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {myUpcomingExams.map((ex) => (
                    <div key={ex.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {ex.courseCode}
                        </span>
                        <span className="font-mono text-xs text-ink-variant">{ex.date}</span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-ink">{ex.courseTitle}</p>
                      <p className="mt-0.5 text-xs text-ink-variant">
                        {ex.time} · {ex.venue}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNED COURSES & ENROLLED ROSTERS */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Assigned Courses & Student Rosters
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Inspect course syllabus specifications, search enrolled students by ID, and verify restricted course boundaries.
            </p>
          </div>

          {myCourses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-outline" />
              <p className="mt-2 text-sm font-semibold text-ink">No courses assigned</p>
              <p className="mt-1 text-xs text-ink-variant">
                You currently have zero courses assigned for Semester 1. Contact Academic Administration.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {myCourses.map((c) => {
                  const isSelected = c.id === resolvedCourseId;
                  const count = getEnrolledStudentsForCourse(c.id).length;
                  return (
                    <article
                      key={c.id}
                      className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                        isSelected
                          ? 'border-primary bg-surface-lowest ring-1 ring-primary/20'
                          : 'border-outline-variant/80 bg-surface-lowest'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {c.code} · {c.credits} cr
                          </span>
                          <StatusBadge label={c.term} tone="primary" />
                        </div>
                        <h2 className="mt-2 font-display text-base font-semibold text-ink">
                          {c.title}
                        </h2>
                        <p className="mt-1 text-xs text-ink-variant">
                          {c.level || '300 Level'} · {c.department}
                        </p>
                        <p className="mt-2 text-xs text-ink-variant line-clamp-2">
                          {c.description}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/60 pt-3">
                        <span className="font-mono text-xs text-ink-variant tabular-nums">
                          {count} roster student(s)
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setInspectCourse(c)}
                            className="min-h-[34px] rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            Course Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCourseId(c.id);
                              setRosterSearch('');
                            }}
                            className={`min-h-[34px] rounded-md px-3 text-xs font-semibold ${
                              isSelected
                                ? 'bg-primary text-white'
                                : 'bg-surface-container text-primary hover:bg-primary hover:text-white'
                            }`}
                          >
                            {isSelected ? 'Viewing Roster' : 'View Students'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Enrolled Student Roster for Active Course */}
              {activeCourse && (
                <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <h2 className="font-display text-lg font-semibold text-ink">
                        Enrolled Students · {activeCourse.code} ({activeCourse.title})
                      </h2>
                      <p className="text-xs text-ink-variant">
                        {activeCourse.level || '300 Level'} · {activeCourse.term} · {activeCourse.schedule} · {activeCourse.room}
                      </p>
                    </div>
                    <div className="relative w-full sm:w-72">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={rosterSearch}
                        onChange={(e) => setRosterSearch(e.target.value)}
                        placeholder="Search by student ID (e.g. STU-2026-0419)..."
                        className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface pl-9 pr-3 text-xs text-ink focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {activeRoster.length === 0 ? (
                    <div className="mt-5 rounded-lg border border-dashed border-outline-variant p-8 text-center">
                      <Users className="mx-auto h-7 w-7 text-outline" />
                      <p className="mt-2 text-sm font-semibold text-ink">No enrolled students</p>
                      <p className="mt-1 text-xs text-ink-variant">
                        No students are currently registered in {activeCourse.code}. Once a student registers, they appear here automatically.
                      </p>
                    </div>
                  ) : filteredRoster.length === 0 ? (
                    <div className="mt-5 rounded-lg border border-dashed border-outline-variant p-8 text-center">
                      <Search className="mx-auto h-7 w-7 text-outline" />
                      <p className="mt-2 text-sm font-semibold text-ink">Student not found</p>
                      <p className="mt-1 text-xs text-ink-variant">
                        No enrolled student in {activeCourse.code} matches &ldquo;{rosterSearch}&rdquo;.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                            <th className="px-4 py-3">Student ID</th>
                            <th className="px-4 py-3">Full Name</th>
                            <th className="px-4 py-3">Program</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/50">
                          {filteredRoster.map((stu) => (
                            <tr key={stu.id} className="hover:bg-surface-low/40">
                              <td className="px-4 py-3 font-mono text-xs text-ink-variant tabular-nums">
                                {stu.institutionalId}
                              </td>
                              <td className="px-4 py-3 font-semibold text-ink">{stu.name}</td>
                              <td className="px-4 py-3 text-xs text-ink-variant">
                                {stu.program} · {stu.yearLevel}
                              </td>
                              <td className="px-4 py-3">
                                <StatusBadge
                                  label={stu.status}
                                  tone={stu.status === 'Active' ? 'success' : 'warning'}
                                />
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedStudentDetail(stu)}
                                  className="min-h-[34px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low"
                                >
                                  View Permitted Info
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}
            </>
          )}

          {/* Unassigned Courses Access Control Guard */}
          {unassignedCourses.length > 0 && (
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink-variant">
                <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Unassigned Courses (Access Restricted)</span>
              </div>
              <p className="mt-1 text-xs text-ink-variant">
                Courses taught by other lecturers are locked from your teaching actions. Attempt access below to verify access denial.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {unassignedCourses.map((uc) => (
                  <div
                    key={uc.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant/70 bg-surface p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-ink-variant">{uc.code}</p>
                      <p className="truncate text-xs font-semibold text-ink">{uc.title}</p>
                      <p className="text-xs text-ink-variant">{uc.lecturerName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setBanner({
                          tone: 'error',
                          text: `Access denied: ${uc.code} (${uc.title}) is assigned to ${uc.lecturerName}, not your account.`,
                        })
                      }
                      className="min-h-[34px] shrink-0 rounded-md border border-[#f4b8b2] px-2.5 text-xs font-semibold text-error hover:bg-error-container/50"
                    >
                      Access Course
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: ATTENDANCE MANAGEMENT & RECORDS */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Attendance Management & Records
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Record new class sessions, correct existing logs, and track student attendance percentages by date range.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAttendanceView('record')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  attendanceView === 'record'
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                Record Session
              </button>
              <button
                type="button"
                onClick={() => setAttendanceView('history')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  attendanceView === 'history'
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                History & Percentages
              </button>
            </div>
          </div>

          {/* Course selector */}
          <div className="flex flex-col gap-4 rounded-xl border border-outline-variant/80 bg-surface-lowest p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {myCourses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCourseId(c.id);
                    setHistoryStudentId('all');
                  }}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    resolvedCourseId === c.id
                      ? 'bg-primary text-white'
                      : 'bg-surface-low text-ink-variant hover:text-ink'
                  }`}
                >
                  {c.code}
                </button>
              ))}
              {unassignedCourses[0] && (
                <button
                  type="button"
                  onClick={() =>
                    setBanner({
                      tone: 'error',
                      text: `Operation denied: ${unassignedCourses[0].code} is not assigned to you. Lecturers can only record or view attendance for assigned courses.`,
                    })
                  }
                  className="min-h-[38px] rounded-lg border border-dashed border-[#f4b8b2] px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-container/40 whitespace-nowrap"
                >
                  Test Unassigned ({unassignedCourses[0].code})
                </button>
              )}
            </div>

            {attendanceView === 'record' && (
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex items-center gap-2">
                  <label htmlFor="att-date" className="text-xs font-semibold text-ink-variant">
                    Session Date
                  </label>
                  <input
                    id="att-date"
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1">
                  <button
                    type="button"
                    onClick={() => setAttendanceMode('new')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      attendanceMode === 'new'
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant'
                    }`}
                  >
                    New Session
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttendanceMode('update')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      attendanceMode === 'update'
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant'
                    }`}
                  >
                    Edit Record
                  </button>
                </div>
              </div>
            )}
          </div>

          {attendanceView === 'record' ? (
            <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/60 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold text-ink">
                    {activeCourse?.code} · {attendanceDate}
                  </span>
                  <StatusBadge
                    label={isSessionAlreadyRecorded ? 'Session Recorded' : 'New Session Draft'}
                    tone={isSessionAlreadyRecorded ? 'success' : 'warning'}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleResetDraftUnmarked}
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3 text-xs font-semibold text-ink-variant hover:bg-surface-low hover:text-ink"
                  >
                    Clear Marks (Test Validation)
                  </button>
                  <button
                    type="button"
                    onClick={handleMarkAllPresentDraft}
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Mark All Present
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitAttendanceSession}
                    className="min-h-[36px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    {attendanceMode === 'update' ? 'Update Attendance' : 'Submit Attendance'}
                  </button>
                </div>
              </div>

              {activeRoster.length === 0 ? (
                <div className="p-8 text-center">
                  <Users className="mx-auto h-7 w-7 text-outline" />
                  <p className="mt-2 text-sm font-semibold text-ink">No enrolled students</p>
                  <p className="mt-1 text-xs text-ink-variant">
                    Cannot record attendance because no students are enrolled in {activeCourse?.code}.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                        <th className="px-5 py-3">Student ID</th>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Selected Status</th>
                        <th className="px-5 py-3 text-right">Mark Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/50">
                      {activeRoster.map((stu) => {
                        const st = getEffectiveDraftStatus(stu.id);
                        return (
                          <tr key={stu.id} className="hover:bg-surface-low/40">
                            <td className="px-5 py-3 font-mono text-xs text-ink-variant tabular-nums">
                              {stu.institutionalId}
                            </td>
                            <td className="px-4 py-3 font-semibold text-ink">{stu.name}</td>
                            <td className="px-4 py-3">
                              {st ? (
                                <StatusBadge
                                  label={st}
                                  tone={
                                    st === 'Present'
                                      ? 'success'
                                      : st === 'Late'
                                        ? 'warning'
                                        : st === 'Excused'
                                          ? 'primary'
                                          : 'error'
                                  }
                                />
                              ) : (
                                <StatusBadge label="Unmarked" tone="warning" />
                              )}
                            </td>
                            <td className="px-5 py-3 text-right">
                              <div className="inline-flex flex-wrap justify-end gap-1.5">
                                {(['Present', 'Late', 'Excused', 'Absent'] as AttendanceStatus[]).map(
                                  (opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => setStudentDraftStatus(stu.id, opt)}
                                      className={`min-h-[34px] rounded-md border px-2.5 text-xs font-semibold transition-colors ${
                                        st === opt
                                          ? 'border-primary bg-primary text-white'
                                          : 'border-outline-variant bg-surface-lowest text-ink-variant hover:bg-surface-low hover:text-ink'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  )
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {/* Filter Bar */}
              <div className="flex flex-wrap items-end gap-4 rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
                <div>
                  <label htmlFor="hist-stu" className="mb-1 block text-xs font-semibold text-ink">
                    Student Filter
                  </label>
                  <select
                    id="hist-stu"
                    value={historyStudentId}
                    onChange={(e) => setHistoryStudentId(e.target.value)}
                    className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                  >
                    <option value="all">All Enrolled Students</option>
                    {activeRoster.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.institutionalId})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="date-from" className="mb-1 block text-xs font-semibold text-ink">
                    From Date
                  </label>
                  <input
                    id="date-from"
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="date-to" className="mb-1 block text-xs font-semibold text-ink">
                    To Date
                  </label>
                  <input
                    id="date-to"
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-ink"
                  />
                </div>
              </div>

              {/* Attendance Percentage Summary */}
              <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
                <div className="border-b border-outline-variant/60 px-5 py-3.5">
                  <h2 className="font-display text-base font-semibold text-ink">
                    Student Attendance Percentages · {activeCourse?.code}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                        <th className="px-5 py-3">Student</th>
                        <th className="px-4 py-3 text-right">Attended</th>
                        <th className="px-4 py-3 text-right">Total Sessions</th>
                        <th className="px-5 py-3 text-right">Attendance %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/50">
                      {studentAttendancePercentages.map((row) => (
                        <tr
                          key={row.id}
                          onClick={() => setHistoryStudentId(row.id)}
                          className="cursor-pointer hover:bg-surface-low/50"
                        >
                          <td className="px-5 py-3">
                            <p className="font-semibold text-ink">{row.name}</p>
                            <p className="font-mono text-xs text-ink-variant">{row.institutionalId}</p>
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-ink">
                            {row.attendedSessions}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-variant">
                            {row.totalSessions}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-bold tabular-nums text-ink">
                            {row.percentage}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Filtered Session Logs */}
              <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
                <div className="border-b border-outline-variant/60 px-5 py-3.5">
                  <h2 className="font-display text-base font-semibold text-ink">
                    Session Log Entries ({courseAttendanceHistory.length})
                  </h2>
                </div>
                {courseAttendanceHistory.length === 0 ? (
                  <p className="p-6 text-sm text-ink-variant">
                    No attendance records match the selected date range and student filter.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                          <th className="px-5 py-3">Date</th>
                          <th className="px-4 py-3">Student</th>
                          <th className="px-5 py-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant/50">
                        {courseAttendanceHistory.map((entry, idx) => (
                          <tr key={`${entry.courseId}-${entry.studentId}-${entry.date}-${idx}`}>
                            <td className="px-5 py-3 font-mono text-xs text-ink-variant">
                              {entry.date}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-ink">
                              {entry.studentName} ({entry.institutionalId})
                            </td>
                            <td className="px-5 py-3 text-right">
                              <StatusBadge
                                label={entry.status}
                                tone={
                                  entry.status === 'Present'
                                    ? 'success'
                                    : entry.status === 'Late'
                                      ? 'warning'
                                      : entry.status === 'Excused'
                                        ? 'primary'
                                        : 'error'
                                }
                              />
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
        </div>
      )}

      {/* TAB 4: EXAMINATION MARKS, GRADING & PERFORMANCE MONITORING */}
      {activeTab === 'marks' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Examination Marks, Grading & Performance
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Enter CA (40%) and Exam (60%) scores (0–100). The backend calculates grades when marks are saved.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCalculateAllGrades}
                className="min-h-[40px] rounded-lg border border-outline-variant bg-surface-lowest px-3.5 text-xs font-semibold text-ink hover:bg-surface-low"
              >
                Refresh Calculated Grades
              </button>
              <button
                type="button"
                onClick={handleSubmitFinalResults}
                className="min-h-[40px] rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Submit Final Results
              </button>
            </div>
          </div>

          {/* Course & Threshold Controls */}
          <div className="flex flex-col gap-4 rounded-xl border border-outline-variant/80 bg-surface-lowest p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {myCourses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSelectedCourseId(c.id);
                    setMarkValidationError(null);
                  }}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    resolvedCourseId === c.id
                      ? 'bg-primary text-white'
                      : 'bg-surface-low text-ink-variant hover:text-ink'
                  }`}
                >
                  {c.code}
                </button>
              ))}
              {unassignedCourses[0] && (
                <button
                  type="button"
                  onClick={() =>
                    setBanner({
                      tone: 'error',
                      text: `Access denied: ${unassignedCourses[0].code} is not assigned to you. You cannot enter marks, view performance, or submit results for unassigned courses.`,
                    })
                  }
                  className="min-h-[38px] rounded-lg border border-dashed border-[#f4b8b2] px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-container/40 whitespace-nowrap"
                >
                  Test Unassigned ({unassignedCourses[0].code})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-ink-variant">Results Status:</span>
              <StatusBadge
                label={courseResultStatuses[resolvedCourseId] || 'Draft'}
                tone={
                  courseResultStatuses[resolvedCourseId] === 'Approved'
                    ? 'success'
                    : courseResultStatuses[resolvedCourseId] === 'Submitted'
                      ? 'primary'
                      : 'warning'
                }
              />
            </div>
          </div>

          {/* Performance Statistics Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
              <p className="text-xs font-medium text-ink-variant">Course Average</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
                {coursePerformanceStats.avg}%
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
              <p className="text-xs font-medium text-ink-variant">Highest Score</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-tertiary tabular-nums">
                {coursePerformanceStats.highest}%
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
              <p className="text-xs font-medium text-ink-variant">Lowest Score</p>
              <p className="mt-1.5 font-display text-2xl font-bold text-ink tabular-nums">
                {coursePerformanceStats.lowest}%
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-4">
              <p className="text-xs font-medium text-ink-variant">
                Below {lowThreshold}% Threshold
              </p>
              <p className="mt-1.5 font-display text-2xl font-bold text-error tabular-nums">
                {coursePerformanceStats.atRiskCount}
              </p>
            </div>
          </div>

          {markValidationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#f4b8b2] bg-error-container/60 px-4 py-3 text-xs font-medium text-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{markValidationError}</span>
            </div>
          )}

          {/* Performance Filter + Marks Entry Table */}
          <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/60 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-ink">
                  {activeCourse?.code} Gradebook ({filteredCourseMarks.length})
                </h2>
                {courseResultStatuses[resolvedCourseId] === 'Approved' && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-tertiary">
                    <Lock className="h-3.5 w-3.5" /> Locked (Approved)
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="perf-thresh" className="text-xs text-ink-variant">
                  Low Threshold %:
                </label>
                <input
                  id="perf-thresh"
                  type="number"
                  min={40}
                  max={90}
                  value={lowThreshold}
                  onChange={(e) => setLowThreshold(Number(e.target.value) || 75)}
                  className="min-h-[34px] w-16 rounded-md border border-outline-variant bg-surface px-2 font-mono text-xs text-ink"
                />
                <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1">
                  <button
                    type="button"
                    onClick={() => setPerfFilterMode('all')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      perfFilterMode === 'all'
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant'
                    }`}
                  >
                    All Students
                  </button>
                  <button
                    type="button"
                    onClick={() => setPerfFilterMode('low')}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                      perfFilterMode === 'low'
                        ? 'bg-surface-lowest text-error shadow-sm'
                        : 'text-ink-variant'
                    }`}
                  >
                    Low Performance (&lt;{lowThreshold}%)
                  </button>
                </div>
              </div>
            </div>

            {activeRoster.length === 0 ? (
              <p className="p-6 text-sm text-ink-variant">
                No students enrolled in {activeCourse?.code}.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3">Student</th>
                      <th className="px-3 py-3">CA Mark (0–100)</th>
                      <th className="px-3 py-3">Exam Mark (0–100)</th>
                      <th className="px-3 py-3 text-right">Total %</th>
                      <th className="px-3 py-3">Grade</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {filteredCourseMarks.map((row) => {
                      const key = `${resolvedCourseId}::${row.studentId}`;
                      const draft = markDrafts[key];
                      const caVal =
                        draft !== undefined
                          ? draft.ca
                          : row.caScore !== null
                            ? String(row.caScore)
                            : '';
                      const examVal =
                        draft !== undefined
                          ? draft.exam
                          : row.examScore !== null
                            ? String(row.examScore)
                            : '';
                      return (
                        <tr key={row.studentId} className="hover:bg-surface-low/40">
                          <td className="px-5 py-3">
                            <p className="font-semibold text-ink">{row.studentName}</p>
                            <p className="font-mono text-xs text-ink-variant">{row.institutionalId}</p>
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              aria-label={`CA mark for ${row.studentName}`}
                              value={caVal}
                              onChange={(e) =>
                                setMarkDrafts((prev) => ({
                                  ...prev,
                                  [key]: { ca: e.target.value, exam: examVal },
                                }))
                              }
                              placeholder="0–100"
                              className="min-h-[36px] w-24 rounded-md border border-outline-variant bg-surface px-2.5 font-mono text-xs text-ink tabular-nums"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <input
                              type="number"
                              aria-label={`Exam mark for ${row.studentName}`}
                              value={examVal}
                              onChange={(e) =>
                                setMarkDrafts((prev) => ({
                                  ...prev,
                                  [key]: { ca: caVal, exam: e.target.value },
                                }))
                              }
                              placeholder="0–100"
                              className="min-h-[36px] w-24 rounded-md border border-outline-variant bg-surface px-2.5 font-mono text-xs text-ink tabular-nums"
                            />
                          </td>
                          <td className="px-3 py-3 text-right font-mono text-sm font-bold tabular-nums text-ink">
                            {row.totalScore !== null ? `${row.totalScore.toFixed(1)}%` : 'Missing'}
                          </td>
                          <td className="px-3 py-3">
                            {row.letterGrade ? (
                              <StatusBadge
                                label={`${row.letterGrade} (${row.gradePoints?.toFixed(1)})`}
                                tone={
                                  (row.totalScore || 0) < lowThreshold ? 'warning' : 'success'
                                }
                              />
                            ) : (
                              <StatusBadge label="Incomplete" tone="warning" />
                            )}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                handleSaveMarkRow(row.studentId, row.caScore, row.examScore)
                              }
                              className="min-h-[34px] rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary-bright"
                            >
                              Save Mark
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Unregistered Student Mark Rejection Verification */}
          <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
            <h2 className="font-display text-base font-semibold text-ink">
              Direct Mark Entry & Enrollment Guard
            </h2>
            <p className="mt-1 text-xs text-ink-variant">
              Verify that marks cannot be recorded for a student who is not enrolled in {activeCourse?.code}.
            </p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="unreg-stu" className="mb-1 block text-xs font-semibold text-ink">
                  Select Any Academy Student
                </label>
                <select
                  id="unreg-stu"
                  value={unregTestStudentId}
                  onChange={(e) => setUnregTestStudentId(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                >
                  {STUDENT_ACCOUNTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.institutionalId})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="unreg-ca" className="mb-1 block text-xs font-semibold text-ink">
                  CA
                </label>
                <input
                  id="unreg-ca"
                  type="number"
                  value={unregTestCa}
                  onChange={(e) => setUnregTestCa(e.target.value)}
                  className="min-h-[38px] w-20 rounded-lg border border-outline-variant bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="unreg-ex" className="mb-1 block text-xs font-semibold text-ink">
                  Exam
                </label>
                <input
                  id="unreg-ex"
                  type="number"
                  value={unregTestExam}
                  onChange={(e) => setUnregTestExam(e.target.value)}
                  className="min-h-[38px] w-20 rounded-lg border border-outline-variant bg-surface px-2.5 font-mono text-xs text-ink"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  const res = await saveStudentMark(
                    resolvedCourseId,
                    unregTestStudentId,
                    unregTestCa,
                    unregTestExam
                  );
                  setBanner({
                    tone: res.ok ? 'success' : 'error',
                    text: res.ok
                      ? `Recorded mark in ${activeCourse?.code}.`
                      : res.error || 'Rejected.',
                  });
                }}
                className="min-h-[38px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink hover:bg-surface-low"
              >
                Submit Direct Mark
              </button>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: ASSIGNMENT MANAGEMENT & SUBMISSION REVIEW */}
      {activeTab === 'assignments' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Assignment Management & Submission Review
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Create, edit, or delete coursework assignments and review/grade on-time or late student submissions.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Create / Edit Assignment Form */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  {editingAsg ? 'Edit Assignment' : 'Create Course Assignment'}
                </h2>
                {editingAsg && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAsg(null);
                      setAsgTitle('');
                      setAsgDesc('');
                    }}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <form noValidate onSubmit={handleCreateOrUpdateAssignment} className="mt-4 space-y-3.5">
                {!editingAsg && (
                  <div>
                    <label htmlFor="asg-crs" className="mb-1 block text-xs font-semibold text-ink">
                      Assigned Course
                    </label>
                    <select
                      id="asg-crs"
                      value={asgCourseId}
                      onChange={(e) => setAsgCourseId(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      {myCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} · {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label htmlFor="asg-title" className="mb-1 block text-xs font-semibold text-ink">
                    Assignment Title
                  </label>
                  <input
                    id="asg-title"
                    type="text"
                    value={asgTitle}
                    onChange={(e) => setAsgTitle(e.target.value)}
                    placeholder="e.g. Problem Set 5: Shortest Paths & Dijkstra"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="asg-due" className="mb-1 block text-xs font-semibold text-ink">
                      Submission Deadline
                    </label>
                    <input
                      id="asg-due"
                      type="text"
                      value={asgDueDate}
                      onChange={(e) => setAsgDueDate(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="asg-wt" className="mb-1 block text-xs font-semibold text-ink">
                      Grade Weight
                    </label>
                    <input
                      id="asg-wt"
                      type="text"
                      value={asgWeight}
                      onChange={(e) => setAsgWeight(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="asg-desc" className="mb-1 block text-xs font-semibold text-ink">
                    Instructions
                  </label>
                  <textarea
                    id="asg-desc"
                    rows={3}
                    value={asgDesc}
                    onChange={(e) => setAsgDesc(e.target.value)}
                    placeholder="Provide deliverable guidelines..."
                    className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <Plus className="h-4 w-4" />
                  <span>{editingAsg ? 'Save Assignment Updates' : 'Publish Assignment'}</span>
                </button>
              </form>
            </section>

            {/* Published Assignments Catalog */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Published Course Assignments ({uniqueAssignmentTemplates.length})
              </h2>
              {uniqueAssignmentTemplates.length === 0 ? (
                <p className="text-sm text-ink-variant">No assignments created yet.</p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {uniqueAssignmentTemplates.map((asg) => (
                    <div
                      key={asg.id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-semibold text-primary">
                          {asg.courseCode} · {asg.weight}
                        </span>
                        <p className="text-sm font-semibold text-ink">{asg.title}</p>
                        <p className="text-xs text-ink-variant">Due {asg.dueDate}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAsg(asg);
                            setAsgTitle(asg.title);
                            setAsgDueDate(asg.dueDate);
                            setAsgWeight(asg.weight);
                            setAsgDesc(asg.description || '');
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-ink hover:bg-surface-low"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        {confirmDeleteAsgId === asg.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                deleteAssignmentItem(asg.id);
                                setConfirmDeleteAsgId(null);
                                setBanner({
                                  tone: 'success',
                                  text: `Deleted assignment "${asg.title}" from ${asg.courseCode}.`,
                                });
                              }}
                              className="min-h-[34px] rounded-md bg-error px-2.5 text-xs font-semibold text-white"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAsgId(null)}
                              className="min-h-[34px] rounded-md border border-outline-variant px-2 text-xs text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAsgId(asg.id)}
                            aria-label={`Delete ${asg.title}`}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-outline-variant px-2.5 text-xs font-semibold text-error hover:bg-error-container/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Submission Review Queue */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-semibold text-ink">
                Student Submission Review Queue
              </h2>
              <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1 self-start sm:self-auto">
                {(['Submitted', 'Late', 'Graded', 'All'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setGradingFilter(f)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      gradingFilter === f
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant hover:text-ink'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredGradingQueue.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-tertiary" />
                <p className="mt-2 text-sm font-semibold text-ink">No matching submissions</p>
                <p className="mt-1 text-xs text-ink-variant">
                  No student submissions currently match the {gradingFilter} filter.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredGradingQueue.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-outline-variant/80 bg-surface-lowest p-5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                        <span className="font-mono font-semibold text-primary">
                          {item.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-ink">{item.studentName}</span>
                        <span aria-hidden="true">·</span>
                        <span>Submitted {item.submittedAt || item.dueDate}</span>
                        {item.isLate && <StatusBadge label="Late Submission" tone="error" />}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-ink">
                        {item.title}
                      </h3>
                      {item.submissionNote && (
                        <p className="mt-1.5 text-xs text-ink-variant">{item.submissionNote}</p>
                      )}
                      {item.feedback && (
                        <p className="mt-1 text-xs font-medium text-tertiary">
                          Published feedback: {item.feedback}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {item.status === 'Graded' && typeof item.score === 'number' ? (
                        <StatusBadge
                          label={`${item.score}/100 · ${item.letterGrade}`}
                          tone="success"
                        />
                      ) : (
                        <StatusBadge label="Needs Review" tone="warning" />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setGradingItem(item);
                          setScoreInput(item.score ? String(item.score) : '90');
                          setFeedbackInput(item.feedback || '');
                          setGradeModalError(null);
                        }}
                        className="min-h-[40px] rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright whitespace-nowrap"
                      >
                        {item.status === 'Graded' ? 'Update Grade' : 'Review & Grade'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 6: COURSE MATERIAL MANAGEMENT */}
      {activeTab === 'materials' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Course Material Management
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Upload verified lecture notes, lab guides, and reference packs (.pdf, .txt, .docx, .pptx, .zip · max 10 MB) directly to Student Portals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Upload New Material
              </h2>
              <form noValidate onSubmit={handleUploadMaterial} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="mat-crs" className="mb-1 block text-xs font-semibold text-ink">
                    Course Selection
                  </label>
                  <select
                    id="mat-crs"
                    value={uploadCourseId}
                    onChange={(e) => setUploadCourseId(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  >
                    <option value="">-- Select Assigned Course --</option>
                    {myCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="mat-type" className="mb-1 block text-xs font-semibold text-ink">
                      Material Type
                    </label>
                    <select
                      id="mat-type"
                      value={uploadType}
                      onChange={(e) => setUploadType(e.target.value as CourseMaterial['type'])}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                    >
                      <option value="Lecture Notes">Lecture Notes</option>
                      <option value="Lab Guide">Lab Guide</option>
                      <option value="Reference Pack">Reference Pack</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="mat-file" className="mb-1 block text-xs font-semibold text-ink">
                      Choose File
                    </label>
                    <input
                      id="mat-file"
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setUploadFileName(file.name);
                          setUploadFileBytes(file.size);
                          if (!uploadTitle) {
                            setUploadTitle(file.name.replace(/\.[^.]+$/, ''));
                          }
                        }
                      }}
                      className="w-full text-xs text-ink-variant"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mat-title" className="mb-1 block text-xs font-semibold text-ink">
                    Resource Title
                  </label>
                  <input
                    id="mat-title"
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Week 12: Graph Coloring & NP-Completeness"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="mat-fname" className="mb-1 block text-xs font-semibold text-ink">
                    File Name & Size
                  </label>
                  <input
                    id="mat-fname"
                    type="text"
                    value={uploadFileName}
                    onChange={(e) => setUploadFileName(e.target.value)}
                    placeholder="e.g. CS301_Week12_Slides.pdf"
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-xs text-ink"
                  />
                  {uploadFileBytes > 0 && (
                    <p className="mt-1 font-mono text-xs text-ink-variant">
                      Selected size: {(uploadFileBytes / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="mat-prev" className="mb-1 block text-xs font-semibold text-ink">
                    Summary / Content Preview
                  </label>
                  <textarea
                    id="mat-prev"
                    rows={2}
                    value={uploadPreview}
                    onChange={(e) => setUploadPreview(e.target.value)}
                    placeholder="Brief synopsis shown to students..."
                    className="w-full rounded-lg border border-outline-variant bg-surface p-2.5 text-xs text-ink"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUploadCourseId(resolvedCourseId);
                      setUploadTitle('Unsupported Binary Executable');
                      setUploadFileName('lab_installer.exe');
                      setUploadFileBytes(450 * 1024);
                    }}
                    className="rounded-md border border-outline-variant px-2.5 py-1 text-xs text-ink-variant hover:text-ink"
                  >
                    Fill .exe Test
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadCourseId(resolvedCourseId);
                      setUploadTitle('Oversized VM Disk Image');
                      setUploadFileName('cloud_cluster_vm.zip');
                      setUploadFileBytes(18 * 1024 * 1024);
                    }}
                    className="rounded-md border border-outline-variant px-2.5 py-1 text-xs text-ink-variant hover:text-ink"
                  >
                    Fill 18 MB Test
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Course Material</span>
                </button>
              </form>
            </section>

            {/* Uploaded Materials List */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Uploaded Materials ({myUploadedMaterials.length})
                </h2>
                <select
                  aria-label="Filter materials by course"
                  value={matFilterCourseId}
                  onChange={(e) => setMatFilterCourseId(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-outline-variant bg-surface px-3 text-xs text-ink"
                >
                  <option value="all">All Assigned Courses</option>
                  {myCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {myUploadedMaterials.length === 0 ? (
                <div className="rounded-lg border border-dashed border-outline-variant p-8 text-center">
                  <FolderOpen className="mx-auto h-7 w-7 text-outline" />
                  <p className="mt-2 text-sm font-semibold text-ink">No materials available</p>
                  <p className="mt-1 text-xs text-ink-variant">
                    No course materials have been uploaded for this selection yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {myUploadedMaterials.map((mat) => (
                    <div
                      key={mat.id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                          <span className="font-mono font-semibold text-primary">
                            {mat.courseCode}
                          </span>
                          <span>·</span>
                          <span>{mat.type}</span>
                          <span>·</span>
                          <span className="font-mono">{mat.size}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-ink">{mat.title}</p>
                        <p className="font-mono text-xs text-ink-variant">
                          {mat.fileName} · Uploaded {mat.uploadedAt}
                        </p>
                      </div>
                      <div className="shrink-0">
                        {confirmDeleteMatId === mat.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteCourseMaterial(mat.id);
                                setConfirmDeleteMatId(null);
                                setBanner({
                                  tone: 'success',
                                  text: `Removed "${mat.title}" from ${mat.courseCode}.`,
                                });
                              }}
                              className="min-h-[34px] rounded-md bg-error px-3 text-xs font-semibold text-white"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMatId(null)}
                              className="min-h-[34px] rounded-md border border-outline-variant px-2.5 text-xs text-ink"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMatId(mat.id)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-outline-variant px-3 text-xs font-semibold text-error hover:bg-error-container/50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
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

      {/* TAB 7: LECTURER EXAMINATION TIMETABLE */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Examination Timetable
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Verified examination dates, invigilation slots, and lab venues for your assigned courses.
            </p>
          </div>

          {!settings.examTimetablePublished ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-outline" />
              <p className="mt-2 text-sm font-semibold text-ink">
                Examination timetable unavailable
              </p>
              <p className="mt-1 text-xs text-ink-variant">
                The Semester 1 examination schedule has not yet been published by the Office of the Registrar.
              </p>
            </div>
          ) : myUpcomingExams.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-outline" />
              <p className="mt-2 text-sm font-semibold text-ink">No scheduled examinations</p>
              <p className="mt-1 text-xs text-ink-variant">
                No examination slots are currently linked to your assigned courses.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">Course</th>
                      <th className="px-4 py-3.5">Exam Date</th>
                      <th className="px-4 py-3.5">Time</th>
                      <th className="px-4 py-3.5">Venue</th>
                      <th className="px-5 py-3.5 text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {myUpcomingExams.map((ex) => (
                      <tr key={ex.id} className="hover:bg-surface-low/40">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {ex.courseCode}
                          </span>
                          <p className="font-semibold text-ink">{ex.courseTitle}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink">{ex.date}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink">{ex.time}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-ink">{ex.venue}</td>
                        <td className="px-5 py-3.5 text-right text-xs text-ink-variant">
                          {ex.updatedAt}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 8: LECTURER COMMUNICATION (ANNOUNCEMENTS + STUDENT MESSAGES) */}
      {activeTab === 'communication' && (
        <div className="space-y-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Course Announcements & Student Messages
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Broadcast notices to enrolled classes and reply directly to student academic inquiries.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Announcement Composer */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Send Course Announcement
              </h2>
              <form noValidate onSubmit={handlePublishNotice} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="notice-title" className="mb-1.5 block text-xs font-semibold text-ink">
                    Headline
                  </label>
                  <input
                    id="notice-title"
                    type="text"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g. Lab Session Room Update"
                    className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="notice-aud" className="mb-1.5 block text-xs font-semibold text-ink">
                      Target Course
                    </label>
                    <select
                      id="notice-aud"
                      value={noticeAudience}
                      onChange={(e) => setNoticeAudience(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      {myCourses.map((c) => (
                        <option key={c.id} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                      <option value="Students">All My Students</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="notice-cat" className="mb-1.5 block text-xs font-semibold text-ink">
                      Category
                    </label>
                    <select
                      id="notice-cat"
                      value={noticeCategory}
                      onChange={(e) =>
                        setNoticeCategory(e.target.value as 'Academic' | 'Deadline' | 'Campus')
                      }
                      className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      <option value="Academic">Academic</option>
                      <option value="Deadline">Deadline</option>
                      <option value="Campus">Campus</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="notice-body" className="mb-1.5 block text-xs font-semibold text-ink">
                    Message Details
                  </label>
                  <textarea
                    id="notice-body"
                    rows={4}
                    value={noticeBody}
                    onChange={(e) => setNoticeBody(e.target.value)}
                    placeholder="Write clear instructions for students..."
                    className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink focus:border-primary focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-bright"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Announcement</span>
                </button>
              </form>
            </section>

            {/* Student Messages Inbox */}
            <section className="space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Student Questions & Messages ({myMessages.length})
                </h2>
              </div>

              {myMessages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center">
                  <MessageSquare className="mx-auto h-7 w-7 text-outline" />
                  <p className="mt-2 text-sm font-semibold text-ink">No student messages</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myMessages.map((msg) => (
                    <article
                      key={msg.id}
                      className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-variant">
                        <span>
                          <strong className="font-mono text-primary">{msg.courseCode}</strong> ·{' '}
                          <strong className="text-ink">{msg.studentName}</strong> · {msg.sentAt}
                        </span>
                        <StatusBadge
                          label={msg.replyText ? 'Replied' : 'Awaiting Reply'}
                          tone={msg.replyText ? 'success' : 'warning'}
                        />
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-ink">
                        {msg.subject}
                      </h3>
                      <p className="mt-1 text-sm text-ink-variant">{msg.body}</p>

                      {msg.replyText && (
                        <div className="mt-3 rounded-lg border border-[#b7e4d1] bg-[#e6f6ef]/70 p-3 text-xs text-[#006242]">
                          <p className="font-semibold">Your Reply ({msg.repliedAt}):</p>
                          <p className="mt-0.5">{msg.replyText}</p>
                        </div>
                      )}

                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingMsg(msg);
                            setReplyText(msg.replyText || '');
                          }}
                          className="min-h-[34px] rounded-md border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low"
                        >
                          {msg.replyText ? 'Edit Reply' : 'Reply to Student'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Recent Announcements */}
              <div className="pt-2">
                <h2 className="mb-3 font-display text-base font-semibold text-ink">
                  Published Campus & Course Bulletins
                </h2>
                <div className="space-y-3">
                  {announcements.slice(0, 4).map((ann) => (
                    <article
                      key={ann.id}
                      className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-ink-variant">
                        <span>
                          <strong className="text-primary">{ann.audience}</strong> · {ann.date}
                        </span>
                        <StatusBadge label={ann.category} tone="primary" />
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-ink">{ann.title}</h3>
                      <p className="mt-1 text-xs text-ink-variant">{ann.body}</p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 9: PROFILE, PASSWORD & ACCESS CONTROL */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Lecturer Profile, Security & Access Control
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Manage your contact details, verify restricted staff record locks, update your password, and test role boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Personal & Staff Profile */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Faculty Profile Information
                </h2>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditFullName(activeProfile.fullName);
                      setEditPhone(activeProfile.phone);
                      setEditOffice(activeProfile.officeLocation);
                      setEditSpec(activeProfile.specialization);
                      setProfileError(null);
                      setIsEditingProfile(true);
                    }}
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3.5 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Update Profile
                  </button>
                )}
              </div>

              {isEditingProfile ? (
                <form noValidate onSubmit={handleSaveProfile} className="mt-4 space-y-4">
                  {profileError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lp-name" className="mb-1 block text-xs font-semibold text-ink">
                        Full Name
                      </label>
                      <input
                        id="lp-name"
                        type="text"
                        value={editFullName}
                        onChange={(e) => setEditFullName(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label htmlFor="lp-phone" className="mb-1 block text-xs font-semibold text-ink">
                        Phone Number
                      </label>
                      <input
                        id="lp-phone"
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lp-office" className="mb-1 block text-xs font-semibold text-ink">
                      Office Location
                    </label>
                    <input
                      id="lp-office"
                      type="text"
                      value={editOffice}
                      onChange={(e) => setEditOffice(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>

                  <div>
                    <label htmlFor="lp-spec" className="mb-1 block text-xs font-semibold text-ink">
                      Research Specialization
                    </label>
                    <input
                      id="lp-spec"
                      type="text"
                      value={editSpec}
                      onChange={(e) => setEditSpec(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>

                  {/* Restricted Read-Only Staff Records */}
                  <div className="rounded-lg border border-outline-variant/70 bg-surface-low p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <Lock className="h-3.5 w-3.5 text-ink-variant" />
                        Restricted Staff Records
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileError(
                            'Modification denied: Staff ID, Department, and Academic Rank are restricted HR records and cannot be edited by lecturers.'
                          )
                        }
                        className="text-xs font-semibold text-error hover:underline"
                      >
                        Attempt Restricted Edit
                      </button>
                    </div>
                    <p className="mt-1 font-mono text-xs text-ink-variant">
                      {activeProfile.staffId} · {activeProfile.department} · {activeProfile.academicRank}
                    </p>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
                    >
                      Save Profile Changes
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Staff ID (Restricted)</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-ink">
                      {activeProfile.staffId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Full Name</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-ink">
                      {activeProfile.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Institutional Email</dt>
                    <dd className="mt-0.5 font-mono text-xs text-ink">{activeProfile.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Phone Number</dt>
                    <dd className="mt-0.5 font-mono text-sm text-ink">{activeProfile.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Department (Restricted)</dt>
                    <dd className="mt-0.5 text-sm text-ink">{activeProfile.department}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">
                      Academic Rank (Restricted)
                    </dt>
                    <dd className="mt-0.5 text-sm text-ink">{activeProfile.academicRank}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Office Location</dt>
                    <dd className="mt-0.5 text-sm text-ink">{activeProfile.officeLocation}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Specialization</dt>
                    <dd className="mt-0.5 text-sm text-ink">{activeProfile.specialization}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Change Password */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                <h2 className="font-display text-lg font-semibold text-ink">Change Password</h2>
              </div>
              <form noValidate onSubmit={handlePasswordSubmit} className="mt-4 space-y-3.5">
                {pwdError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{pwdError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="l-curr-pwd" className="mb-1 block text-xs font-semibold text-ink">
                    Current Password
                  </label>
                  <input
                    id="l-curr-pwd"
                    type="password"
                    value={currPwd}
                    onChange={(e) => setCurrPwd(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="l-new-pwd" className="mb-1 block text-xs font-semibold text-ink">
                    New Password (min 8 chars, letters + numbers)
                  </label>
                  <input
                    id="l-new-pwd"
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="l-conf-pwd" className="mb-1 block text-xs font-semibold text-ink">
                    Confirm New Password
                  </label>
                  <input
                    id="l-conf-pwd"
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] w-full rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Update Password
                </button>
              </form>
            </section>
          </div>

          {/* Access Control Verification Strip */}
          <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-primary" />
              <h2 className="font-display text-base font-semibold text-ink">
                Role Access Control & Session Security
              </h2>
            </div>
            <p className="mt-1 text-xs text-ink-variant">
              Verify strict isolation between Lecturer, Student, and Administrator routes, restricted courses, and session expiry behavior.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/admin"
                className="inline-flex min-h-[38px] items-center rounded-lg border border-outline-variant px-3.5 text-xs font-semibold text-ink hover:bg-surface-low"
              >
                Test Restricted Admin Route (/admin)
              </Link>
              <button
                type="button"
                onClick={() =>
                  setBanner({
                    tone: 'error',
                    text: 'Access denied: Lecturers cannot access courses assigned to other faculty members (e.g. ICT 245).',
                  })
                }
                className="inline-flex min-h-[38px] items-center rounded-lg border border-outline-variant px-3.5 text-xs font-semibold text-ink hover:bg-surface-low"
              >
                Test Another Lecturer&apos;s Course Access
              </button>
              <button
                type="button"
                onClick={expireSession}
                className="inline-flex min-h-[38px] items-center rounded-lg border border-[#f4b8b2] px-3.5 text-xs font-semibold text-error hover:bg-error-container/50"
              >
                Simulate Session Expiry
              </button>
            </div>
          </section>
        </div>
      )}

      {/* COURSE DETAILS MODAL */}
      {inspectCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {inspectCourse.code} · {inspectCourse.level || '300 Level'}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {inspectCourse.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectCourse(null)}
                aria-label="Close course details"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-variant">
              {inspectCourse.description}
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-outline-variant/70 bg-surface p-3.5 text-xs">
              <div>
                <dt className="text-ink-variant">Semester</dt>
                <dd className="mt-0.5 font-semibold text-ink">{inspectCourse.term}</dd>
              </div>
              <div>
                <dt className="text-ink-variant">Academic Level</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {inspectCourse.level || '300 Level'}
                </dd>
              </div>
              <div>
                <dt className="text-ink-variant">Schedule</dt>
                <dd className="mt-0.5 font-semibold text-ink">{inspectCourse.schedule}</dd>
              </div>
              <div>
                <dt className="text-ink-variant">Venue</dt>
                <dd className="mt-0.5 font-semibold text-ink">{inspectCourse.room}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* PERMITTED STUDENT DETAILS MODAL */}
      {selectedStudentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {selectedStudentDetail.institutionalId}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-ink">
                  {selectedStudentDetail.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudentDetail(null)}
                aria-label="Close student details"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <dt className="text-ink-variant">Institutional Email</dt>
                <dd className="font-mono text-ink">{selectedStudentDetail.email}</dd>
              </div>
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <dt className="text-ink-variant">Department</dt>
                <dd className="font-semibold text-ink">{selectedStudentDetail.department}</dd>
              </div>
              <div className="flex justify-between border-b border-outline-variant/50 pb-2">
                <dt className="text-ink-variant">Academic Program</dt>
                <dd className="font-semibold text-ink">{selectedStudentDetail.program}</dd>
              </div>
              <div className="flex justify-between pb-1">
                <dt className="text-ink-variant">Academic Level</dt>
                <dd className="font-semibold text-ink">{selectedStudentDetail.yearLevel}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-variant">
              Showing permitted academic records only. Private financial &amp; emergency details are restricted.
            </p>
          </div>
        </div>
      )}

      {/* GRADING MODAL */}
      {gradingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {gradingItem.courseCode} · {gradingItem.studentName}
                </span>
                <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                  Evaluate Submission
                </h2>
                <p className="mt-0.5 text-xs text-ink-variant">{gradingItem.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setGradingItem(null)}
                aria-label="Close grading dialog"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {gradingItem.submissionNote && (
              <div className="mt-4 rounded-lg border border-outline-variant/70 bg-surface-low p-3 text-xs text-ink">
                <span className="font-semibold">Student Work Note: </span>
                {gradingItem.submissionNote}
              </div>
            )}

            <form noValidate onSubmit={handlePublishGrade} className="mt-4 space-y-4">
              {gradeModalError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{gradeModalError}</span>
                </div>
              )}

              <div>
                <label htmlFor="grade-score" className="mb-1.5 block text-xs font-semibold text-ink">
                  Numeric Score (0 – 100)
                </label>
                <input
                  id="grade-score"
                  type="number"
                  value={scoreInput}
                  onChange={(e) => setScoreInput(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink tabular-nums focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="grade-feedback" className="mb-1.5 block text-xs font-semibold text-ink">
                  Rubric Feedback
                </label>
                <textarea
                  id="grade-feedback"
                  rows={3}
                  value={feedbackInput}
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Provide constructive evaluation notes..."
                  className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setGradingItem(null)}
                  className="min-h-[42px] rounded-lg border border-outline-variant px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Publish Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPLY TO STUDENT MESSAGE MODAL */}
      {replyingMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {replyingMsg.courseCode} · {replyingMsg.studentName}
                </span>
                <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                  Reply to Student Message
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReplyingMsg(null)}
                aria-label="Close reply modal"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 rounded-lg bg-surface-low p-3 text-xs text-ink-variant">
              <strong className="text-ink">{replyingMsg.subject}: </strong>
              {replyingMsg.body}
            </p>
            <form noValidate onSubmit={handleSendReply} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reply-text" className="mb-1 block text-xs font-semibold text-ink">
                  Response Message
                </label>
                <textarea
                  id="reply-text"
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your response to the student..."
                  className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReplyingMsg(null)}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <Award className="hidden h-3.5 w-3.5" />
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Reply</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
