'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  FileDown,
  FileText,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  Lock,
  MapPin,
  Receipt,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { PortalShell, NavItem } from './PortalShell';
import { StatusBadge } from './StatusBadge';
import { useSchool } from '@/lib/school-store';
import {
  Announcement,
  Assignment,
  Course,
  CourseMaterial,
  GradeRecord,
  NotificationItem,
  PaymentTransaction,
} from '@/lib/school-types';

type StudentTab =
  | 'overview'
  | 'courses'
  | 'exams'
  | 'materials'
  | 'attendance'
  | 'results'
  | 'fees'
  | 'notices'
  | 'profile';

export function StudentPortal() {
  const router = useRouter();
  const {
    currentUser,
    courses,
    studentCourseIds,
    assignments,
    grades,
    attendance,
    announcements,
    notifications,
    exams,
    materials,
    tuition,
    payments,
    enrollmentRequests,
    transcriptRequests,
    profiles,
    lecturerMessages,
    settings,
    submitAssignment,
    registerCourse,
    requestCourseChange,
    updateStudentProfile,
    changePassword,
    processFeePayment,
    markNotificationRead,
    markAllNotificationsRead,
    requestTranscript,
    sendStudentMessage,
    expireSession,
  } = useSchool();

  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  // Overview / Coursework state
  const [assignmentFilter, setAssignmentFilter] = useState<
    'All' | 'Due Soon' | 'Submitted' | 'Graded'
  >('All');
  const [submittingAssignment, setSubmittingAssignment] = useState<Assignment | null>(null);
  const [submissionNote, setSubmissionNote] = useState('');

  // Courses & Registration state
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedCourseDetail, setSelectedCourseDetail] = useState<Course | null>(null);
  const [requestingCourseId, setRequestingCourseId] = useState<string | null>(null);
  const [requestReason, setRequestReason] = useState('');

  // Results & Transcript state
  const [selectedSemester, setSelectedSemester] = useState<'All' | 'Semester 1' | 'Semester 2'>(
    'All'
  );
  const [selectedGradeDetail, setSelectedGradeDetail] = useState<GradeRecord | null>(null);
  const [transcriptMethod, setTranscriptMethod] = useState<
    'Official PDF' | 'Sealed Campus Pickup'
  >('Official PDF');
  const [transcriptRecipient, setTranscriptRecipient] = useState('');
  const [transcriptPurpose, setTranscriptPurpose] = useState('');
  const [transcriptError, setTranscriptError] = useState<string | null>(null);

  // Fees & Payment Modal state
  const [showPayModal, setShowPayModal] = useState(false);
  const [payMethod, setPayMethod] = useState<PaymentTransaction['method']>('MTN Mobile Money');
  const [payAmount, setPayAmount] = useState('150000');
  const [payReference, setPayReference] = useState('+237 677 412 890');
  const [activeReceipt, setActiveReceipt] = useState<PaymentTransaction | null>(null);

  // Notices & Notifications state
  const [noticeSegment, setNoticeSegment] = useState<'announcements' | 'notifications' | 'messages'>(
    'announcements'
  );
  const [noticeFilter, setNoticeFilter] = useState<'All' | 'Academic' | 'Deadline' | 'Campus'>(
    'All'
  );
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [msgCourseId, setMsgCourseId] = useState('cs-301');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Profile & Security state
  const activeStudentId = currentUser?.id || 'stu-0419';
  const activeInstId = currentUser?.institutionalId || 'STU-2026-0419';
  const activeProfile = useMemo(
    () =>
      profiles[activeStudentId] || {
        studentId: activeStudentId,
        institutionalId: activeInstId,
        fullName: currentUser?.name || 'Steve',
        email: currentUser?.email || 'steve@group10academy.edu',
        phone: '+237 677 412 890',
        address: 'Molyko Academic Quarter, Buea',
        emergencyContact: '',
        department: currentUser?.department || 'Computer Science',
        program: currentUser?.titleOrProgram || 'B.Sc. Computer Science',
        yearLevel: currentUser?.yearLevel || 3,
        advisor: 'Dr. Julian Vance',
      },
    [
      profiles,
      activeStudentId,
      activeInstId,
      currentUser?.name,
      currentUser?.email,
      currentUser?.department,
      currentUser?.titleOrProgram,
      currentUser?.yearLevel,
    ]
  );

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(activeProfile.fullName);
  const [editPhone, setEditPhone] = useState(activeProfile.phone);
  const [editAddress, setEditAddress] = useState(activeProfile.address);
  const [editEmergency, setEditEmergency] = useState(activeProfile.emergencyContact);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);

  const enrolledCourses = useMemo(
    () => courses.filter((c) => studentCourseIds.includes(c.id)),
    [courses, studentCourseIds]
  );

  const studentAssignments = useMemo(
    () => assignments.filter((a) => a.studentId === activeStudentId),
    [assignments, activeStudentId]
  );

  const filteredAssignments = useMemo(() => {
    if (assignmentFilter === 'All') return studentAssignments;
    return studentAssignments.filter((a) => a.status === assignmentFilter);
  }, [studentAssignments, assignmentFilter]);

  const pendingCount = useMemo(
    () => studentAssignments.filter((a) => a.status === 'Due Soon').length,
    [studentAssignments]
  );

  const totalCredits = useMemo(
    () => enrolledCourses.reduce((sum, c) => sum + c.credits, 0),
    [enrolledCourses]
  );

  const filteredGrades = useMemo(() => {
    if (selectedSemester === 'All') return grades;
    return grades.filter((g) => g.term === selectedSemester);
  }, [grades, selectedSemester]);

  const cumulativeGpa = useMemo(() => {
    if (grades.length === 0) return '0.00';
    const totalPoints = grades.reduce((sum, g) => sum + g.gradePoints * g.credits, 0);
    const totalGradeCredits = grades.reduce((sum, g) => sum + g.credits, 0);
    return totalGradeCredits > 0 ? (totalPoints / totalGradeCredits).toFixed(2) : '0.00';
  }, [grades]);

  const semesterGpa = useMemo(() => {
    if (filteredGrades.length === 0) return '0.00';
    const totalPoints = filteredGrades.reduce((sum, g) => sum + g.gradePoints * g.credits, 0);
    const totalGradeCredits = filteredGrades.reduce((sum, g) => sum + g.credits, 0);
    return totalGradeCredits > 0 ? (totalPoints / totalGradeCredits).toFixed(2) : '0.00';
  }, [filteredGrades]);

  const myAttendance = useMemo(
    () => attendance.filter((a) => a.studentId === activeStudentId),
    [attendance, activeStudentId]
  );

  const attendanceRate = useMemo(() => {
    if (myAttendance.length === 0) return '0.0%';
    const present = myAttendance.filter(
      (a) => a.status === 'Present' || a.status === 'Late'
    ).length;
    return `${((present / myAttendance.length) * 100).toFixed(1)}%`;
  }, [myAttendance]);

  const myTuition = useMemo(
    () => tuition.find((t) => t.studentId === activeInstId),
    [tuition, activeInstId]
  );

  const outstandingBalance = useMemo(
    () => (myTuition ? Math.max(0, myTuition.amountDue - myTuition.amountPaid) : 0),
    [myTuition]
  );

  const myPayments = useMemo(
    () => payments.filter((p) => p.studentId === activeInstId),
    [payments, activeInstId]
  );

  const myExams = useMemo(
    () => exams.filter((e) => studentCourseIds.includes(e.courseId)),
    [exams, studentCourseIds]
  );

  const myTranscripts = useMemo(
    () => transcriptRequests.filter((t) => t.studentId === activeInstId),
    [transcriptRequests, activeInstId]
  );

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.studentId === activeStudentId),
    [notifications, activeStudentId]
  );

  const unreadNotifications = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  const visibleAnnouncements = useMemo(() => {
    const relevant = announcements.filter(
      (a) =>
        a.audience === 'All Campus' ||
        a.audience === 'Students' ||
        a.audience.startsWith('CS') ||
        a.audience.startsWith('ICT')
    );
    if (noticeFilter === 'All') return relevant;
    return relevant.filter((a) => a.category === noticeFilter);
  }, [announcements, noticeFilter]);

  const filteredCatalog = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q) ||
        c.lecturerName.toLowerCase().includes(q)
    );
  }, [courses, courseSearch]);

  const missingProfileFields = useMemo(() => {
    const missing: string[] = [];
    if (!activeProfile.phone.trim()) missing.push('Phone Number');
    if (!activeProfile.address.trim()) missing.push('Residential Address');
    if (!activeProfile.emergencyContact.trim()) missing.push('Emergency Contact');
    return missing;
  }, [activeProfile]);

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, badgeCount: pendingCount },
    { id: 'courses', label: 'Courses & Registration', icon: BookOpen },
    { id: 'exams', label: 'Exam Timetable', icon: Calendar },
    { id: 'materials', label: 'Course Materials', icon: FolderOpen },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'results', label: 'Results & Transcript', icon: Award },
    { id: 'fees', label: 'Fees & Payments', icon: CreditCard },
    {
      id: 'notices',
      label: 'Notices & Alerts',
      icon: Bell,
      badgeCount: unreadNotifications,
    },
    { id: 'profile', label: 'Profile & Security', icon: User },
  ];

  const handleConfirmSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAssignment) return;
    submitAssignment(submittingAssignment.id, submissionNote);
    setFeedbackBanner({
      tone: 'success',
      text: `Submitted "${submittingAssignment.title}" to instructor grading queue.`,
    });
    setSubmittingAssignment(null);
    setSubmissionNote('');
  };

  const handleConfirmCourseDropRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestingCourseId) return;
    requestCourseChange(requestingCourseId, 'Drop Course', requestReason);
    setFeedbackBanner({
      tone: 'success',
      text: 'Submitted drop course request to the Office of the Registrar.',
    });
    setRequestingCourseId(null);
    setRequestReason('');
  };

  const handleDownloadMaterial = (mat: CourseMaterial) => {
    const isRegistered = studentCourseIds.includes(mat.courseId);
    if (!isRegistered) {
      setFeedbackBanner({
        tone: 'error',
        text: `Access denied: You must register for ${mat.courseCode} to access or download its restricted course materials.`,
      });
      return;
    }

    const blob = new Blob([`${mat.title}\n\n${mat.contentPreview}\n`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = mat.fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setFeedbackBanner({
      tone: 'success',
      text: `Downloaded "${mat.fileName}" (${mat.size}).`,
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    const res = await updateStudentProfile(activeStudentId, {
      fullName: editName,
      phone: editPhone,
      address: editAddress,
      emergencyContact: editEmergency,
    });
    if (!res.ok) {
      setProfileError(res.error || 'Unable to update profile.');
      return;
    }
    setIsEditingProfile(false);
    setFeedbackBanner({
      tone: 'success',
      text: 'Personal profile updated successfully.',
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError(null);
    const res = changePassword(currPwd, newPwd, confirmPwd);
    if (!res.ok) {
      setPwdError(res.error || 'Unable to update password.');
      return;
    }
    setCurrPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setFeedbackBanner({
      tone: 'success',
      text: 'Password updated successfully. Use your new password on next sign-in.',
    });
  };

  const handleFeePaymentAction = (outcome: 'confirm' | 'fail' | 'cancel') => {
    const numeric = Number(payAmount);
    const res = processFeePayment({
      amount: Number.isFinite(numeric) ? numeric : 0,
      method: payMethod,
      reference: payReference,
      outcome,
    });

    if (!res.ok) {
      setShowPayModal(false);
      setFeedbackBanner({
        tone: 'error',
        text: res.error || 'Payment was not completed.',
      });
      return;
    }

    setShowPayModal(false);
    if (res.transaction) {
      setActiveReceipt(res.transaction);
    }
    setFeedbackBanner({
      tone: 'success',
      text: `Payment of ${numeric.toLocaleString()} FCFA confirmed. Official receipt generated.`,
    });
  };

  const handleSubmitTranscript = (e: React.FormEvent) => {
    e.preventDefault();
    setTranscriptError(null);
    const res = requestTranscript({
      deliveryMethod: transcriptMethod,
      recipient: transcriptRecipient,
      purpose: transcriptPurpose,
    });
    if (!res.ok) {
      setTranscriptError(res.error || 'Please fill in all required transcript fields.');
      return;
    }
    setTranscriptRecipient('');
    setTranscriptPurpose('');
    setFeedbackBanner({
      tone: 'success',
      text: 'Official academic transcript request submitted and tracked below.',
    });
  };

  return (
    <PortalShell
      requiredRole="student"
      portalSubtitle={`${activeProfile.program} · ${activeProfile.institutionalId}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => {
        setFeedbackBanner(null);
        setActiveTab(id as StudentTab);
      }}
      headerAction={
        <button
          type="button"
          onClick={() => {
            setActiveTab('notices');
            setNoticeSegment('notifications');
          }}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low whitespace-nowrap"
        >
          <Bell className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="tabular-nums">{unreadNotifications} Alerts</span>
        </button>
      }
    >
      {feedbackBanner && (
        <div
          role="alert"
          className={`mb-6 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm font-medium ${
            feedbackBanner.tone === 'success'
              ? 'border-[#b7e4d1] bg-[#e6f6ef] text-[#006242]'
              : 'border-[#f4b8b2] bg-error-container/60 text-error'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedbackBanner.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 hover:bg-black/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Welcome back, {activeProfile.fullName}
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Semester 1 · {enrolledCourses.length} registered courses
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('exams')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low whitespace-nowrap"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Exam Timetable</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-bright whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Manage Courses</span>
              </button>
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Cumulative GPA</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {settings.resultsPublished ? cumulativeGpa : 'Pending'}
              </p>
              <p className="mt-1 text-xs font-medium text-tertiary">Dean&apos;s List Standing</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Active Term Credits</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {totalCredits.toFixed(1)}
              </p>
              <p className="mt-1 text-xs text-ink-variant">
                Across {enrolledCourses.length} courses
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Attendance Rate</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                {attendanceRate}
              </p>
              <p className="mt-1 text-xs text-ink-variant">Semester 1 verified sessions</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Outstanding Fees</p>
              <p className="mt-2 font-display text-2xl font-bold text-ink tabular-nums">
                {outstandingBalance.toLocaleString()} FCFA
              </p>
              <p className="mt-1 text-xs text-ink-variant">
                {outstandingBalance === 0 ? 'Fully paid for Semester 1' : 'Due Nov 30, 2026'}
              </p>
            </div>
          </div>

          {/* Split Section: Schedule & Coursework */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Weekly Class Timetable
                </h2>
                <span className="text-xs font-medium text-ink-variant">Mon – Fri</span>
              </div>

              {enrolledCourses.length === 0 ? (
                <p className="text-sm text-ink-variant">
                  No courses are registered for Semester 1 yet.
                </p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {enrolledCourses.map((course, idx) => (
                    <div key={course.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-primary">
                            {course.code}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                            {course.title}
                          </p>
                        </div>
                        <StatusBadge
                          label={idx === 0 ? 'Next Class' : 'Enrolled'}
                          tone={idx === 0 ? 'primary' : 'success'}
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-variant">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{course.schedule}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{course.room}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Coursework & Submissions
                </h2>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-low p-1">
                  {(['All', 'Due Soon', 'Submitted', 'Graded'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setAssignmentFilter(status)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        assignmentFilter === status
                          ? 'bg-surface-lowest text-ink shadow-sm'
                          : 'text-ink-variant hover:text-ink'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="rounded-lg border border-dashed border-outline-variant bg-surface p-8 text-center">
                  <ClipboardList className="mx-auto h-7 w-7 text-outline" />
                  <p className="mt-2 text-sm font-semibold text-ink">No matching coursework</p>
                  <p className="mt-1 text-xs text-ink-variant">
                    Switch filter tabs to view other assignments for Semester 1.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {filteredAssignments.map((item) => (
                    <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                            <span className="font-mono font-semibold text-primary">
                              {item.courseCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Weight {item.weight}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Due {item.dueDate}</span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-ink">{item.title}</h3>
                          {item.submissionNote && (
                            <p className="mt-1.5 text-xs text-ink-variant">
                              Submission: {item.submissionNote}
                            </p>
                          )}
                          {item.feedback && (
                            <p className="mt-1 text-xs font-medium text-tertiary">
                              Instructor feedback: {item.feedback}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {item.status === 'Graded' && typeof item.score === 'number' ? (
                            <StatusBadge
                              label={`${item.score}/100 (${item.letterGrade})`}
                              tone="success"
                            />
                          ) : item.status === 'Submitted' ? (
                            <StatusBadge label="Submitted" tone="primary" />
                          ) : (
                            <>
                              <StatusBadge label="Due Soon" tone="warning" />
                              <button
                                type="button"
                                onClick={() => {
                                  setSubmittingAssignment(item);
                                  setSubmissionNote('');
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-bright whitespace-nowrap"
                              >
                                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Submit</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === 'courses' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Courses & Registration
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                View your registered courses, inspect course details, or register for open Semester 1 sections.
              </p>
            </div>
            <StatusBadge
              label={settings.registrationOpen ? 'Registration Open' : 'Registration Closed'}
              tone={settings.registrationOpen ? 'success' : 'error'}
            />
          </div>

          {!settings.registrationOpen && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#f4dbac] bg-[#fef6e6] p-4 text-xs font-medium text-[#9a5b00]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Course registration is currently closed by the Office of the Registrar. New registrations will be rejected until the window reopens.
              </span>
            </div>
          )}

          {/* My Registered Courses */}
          <section className="space-y-3">
            <h2 className="font-display text-lg font-semibold text-ink">
              My Registered Courses ({enrolledCourses.length})
            </h2>
            {enrolledCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center">
                <BookOpen className="mx-auto h-7 w-7 text-outline" />
                <p className="mt-2 text-sm font-semibold text-ink">
                  No courses are currently registered
                </p>
                <p className="mt-1 text-xs text-ink-variant">
                  Browse the course catalog below to register for Semester 1 sections.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {enrolledCourses.map((course) => {
                  const pendingDrop = enrollmentRequests.find(
                    (r) => r.courseCode === course.code && r.status === 'Pending'
                  );
                  return (
                    <article
                      key={course.id}
                      className="flex flex-col justify-between rounded-xl border border-outline-variant/80 bg-surface-lowest p-5"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-mono text-xs font-semibold text-primary">
                              {course.code} · {course.credits} Credits
                            </span>
                            <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                              {course.title}
                            </h3>
                          </div>
                          <StatusBadge label="Registered" tone="success" />
                        </div>
                        <p className="mt-2 text-xs text-ink-variant">
                          Lecturer: <strong className="text-ink">{course.lecturerName}</strong> ·{' '}
                          {course.schedule} · {course.room}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/50 pt-4">
                        <button
                          type="button"
                          onClick={() => setSelectedCourseDetail(course)}
                          className="min-h-[38px] rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                        >
                          View Details
                        </button>
                        {pendingDrop ? (
                          <span className="text-xs font-medium text-ink-variant">
                            Drop request pending
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setRequestingCourseId(course.id);
                              setRequestReason('');
                            }}
                            className="min-h-[38px] rounded-lg border border-outline-variant px-3.5 py-1.5 text-xs font-semibold text-ink-variant hover:bg-surface-low hover:text-ink"
                          >
                            Request Drop
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Course Catalog for Registration */}
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="font-display text-lg font-semibold text-ink">
                Academic Course Catalog
              </h2>
              <div className="relative w-full sm:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="Search code, title, lecturer..."
                  className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface-lowest pl-9 pr-3 text-sm text-ink placeholder:text-outline focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredCatalog.map((course) => {
                const isEnrolled = studentCourseIds.includes(course.id);
                const isIneligible =
                  typeof course.minYear === 'number' &&
                  (activeProfile.yearLevel || 3) < course.minYear;
                return (
                  <article
                    key={course.id}
                    className="flex flex-col justify-between rounded-xl border border-outline-variant/80 bg-surface-lowest p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-xs font-semibold text-primary">
                            {course.code} · {course.credits} Credits
                          </span>
                          <h3 className="mt-1 font-display text-base font-semibold text-ink">
                            {course.title}
                          </h3>
                        </div>
                        {isEnrolled ? (
                          <StatusBadge label="Registered" tone="success" />
                        ) : isIneligible ? (
                          <StatusBadge label={`Year ${course.minYear}+ Req`} tone="warning" />
                        ) : (
                          <StatusBadge label="Available" tone="neutral" />
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-ink-variant">
                        {course.description}
                      </p>
                      {course.eligibilityNote && (
                        <p className="mt-1.5 text-xs font-medium text-[#9a5b00]">
                          Eligibility: {course.eligibilityNote}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-variant">
                        <span>{course.lecturerName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.schedule}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.room}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {course.enrolled}/{course.capacity} seats
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-outline-variant/50 pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedCourseDetail(course)}
                        className="min-h-[38px] rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                      >
                        Details
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const res = await registerCourse(course.id);
                          if (res.ok) {
                            setFeedbackBanner({
                              tone: 'success',
                              text: `Successfully registered for ${course.code} (${course.title}).`,
                            });
                          } else {
                            setFeedbackBanner({
                              tone: 'error',
                              text: res.error || 'Course registration rejected.',
                            });
                          }
                        }}
                        className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                          isEnrolled
                            ? 'border border-outline-variant bg-surface-low text-ink-variant hover:bg-surface-container'
                            : 'bg-primary text-white hover:bg-primary-bright'
                        }`}
                      >
                        {isEnrolled ? 'Already Registered' : 'Register Course'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'exams' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Examination Timetable
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Verified Semester 1 examination dates, session times, and room allocations for your registered courses.
              </p>
            </div>
            <StatusBadge
              label={settings.examTimetablePublished ? 'Published' : 'Unpublished'}
              tone={settings.examTimetablePublished ? 'success' : 'warning'}
            />
          </div>

          {!settings.examTimetablePublished ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-outline" />
              <h2 className="mt-3 font-display text-lg font-semibold text-ink">
                Examination Timetable Unavailable
              </h2>
              <p className="mt-1 text-sm text-ink-variant">
                The Office of the Registrar has not published the official examination timetable yet.
              </p>
            </div>
          ) : myExams.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <Calendar className="mx-auto h-8 w-8 text-outline" />
              <p className="mt-2 text-sm font-semibold text-ink">
                No examinations scheduled for your current enrollment.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">Course</th>
                      <th className="px-4 py-3.5">Exam Date</th>
                      <th className="px-4 py-3.5">Time</th>
                      <th className="px-4 py-3.5">Venue & Seat</th>
                      <th className="px-5 py-3.5 text-right">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {myExams.map((ex) => (
                      <tr key={ex.id} className="hover:bg-surface-low/50">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {ex.courseCode}
                          </span>
                          <p className="font-semibold text-ink">{ex.courseTitle}</p>
                        </td>
                        <td className="px-4 py-3.5 font-medium tabular-nums text-ink">{ex.date}</td>
                        <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-ink">
                          {ex.time}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink">{ex.venue}</p>
                          <p className="text-xs text-ink-variant">{ex.seatRange}</p>
                        </td>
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

      {activeTab === 'materials' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              Course Materials & Lab Packs
            </h1>
            <p className="mt-1 text-sm text-ink-variant">
              Download lecture notes and lab manuals for courses you are registered in. Unregistered courses remain restricted.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {materials.map((mat) => {
              const isEnrolled = studentCourseIds.includes(mat.courseId);
              return (
                <article
                  key={mat.id}
                  className="flex flex-col justify-between rounded-xl border border-outline-variant/80 bg-surface-lowest p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {mat.courseCode} · {mat.type}
                      </span>
                      {isEnrolled ? (
                        <StatusBadge label="Unlocked" tone="success" />
                      ) : (
                        <StatusBadge label="Restricted" tone="error" />
                      )}
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold text-ink">
                      {mat.title}
                    </h2>
                    <p className="mt-2 text-xs text-ink-variant">
                      {isEnrolled
                        ? mat.contentPreview.split('\n')[0]
                        : `Restricted to students registered in ${mat.courseCode}.`}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-outline-variant/50 pt-4">
                    <span className="font-mono text-xs text-ink-variant tabular-nums">
                      {mat.size} · {mat.uploadedAt}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadMaterial(mat)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        isEnrolled
                          ? 'bg-primary text-white hover:bg-primary-bright'
                          : 'border border-outline-variant bg-surface-low text-ink-variant hover:text-ink'
                      }`}
                    >
                      {isEnrolled ? (
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{isEnrolled ? 'Download' : 'Access Restricted'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Class Attendance Record
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Verified by course lecturers in real time. Attendance logs are read-only for students.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-right">
                <span className="block text-xs text-ink-variant">Attendance Rate</span>
                <span className="font-display text-xl font-bold text-primary tabular-nums">
                  {attendanceRate}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setFeedbackBanner({
                    tone: 'error',
                    text: 'Access denied: Students are not permitted to modify verified attendance records.',
                  })
                }
                className="min-h-[42px] rounded-lg border border-outline-variant bg-surface-lowest px-3.5 py-2 text-xs font-semibold text-ink-variant hover:bg-surface-low"
              >
                Request Correction
              </button>
            </div>
          </div>

          {myAttendance.length === 0 ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <ClipboardCheck className="mx-auto h-8 w-8 text-outline" />
              <p className="mt-2 text-sm font-semibold text-ink">No attendance records found</p>
              <p className="mt-1 text-xs text-ink-variant">
                Records appear here once lecturers mark session attendance.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">Course</th>
                      <th className="px-4 py-3.5">Session Date</th>
                      <th className="px-4 py-3.5">Verified Status</th>
                      <th className="px-5 py-3.5 text-right">Permissions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {myAttendance.map((entry) => {
                      const course = courses.find((c) => c.id === entry.courseId);
                      return (
                        <tr
                          key={`${entry.courseId}-${entry.date}`}
                          className="hover:bg-surface-low/50"
                        >
                          <td className="px-5 py-3.5">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {course?.code || entry.courseId.toUpperCase()}
                            </span>
                            <p className="font-medium text-ink">{course?.title || 'Course Session'}</p>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-ink-variant">
                            {entry.date}
                          </td>
                          <td className="px-4 py-3.5">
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
                          <td className="px-5 py-3.5 text-right text-xs text-ink-variant">
                            Read-only
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'results' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Examination Results & Academic Transcript
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Inspect semester performance, course mark breakdowns, and request official transcripts.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 rounded-lg bg-surface-low p-1">
                {(['All', 'Semester 1', 'Semester 2'] as const).map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setSelectedSemester(sem)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedSemester === sem
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant hover:text-ink'
                    }`}
                  >
                    {sem === 'All' ? 'All Semesters' : sem}
                  </button>
                ))}
              </div>
              <div className="rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2 text-right">
                <span className="block text-xs text-ink-variant">
                  {selectedSemester === 'All' ? 'Cumulative GPA' : `${selectedSemester} GPA`}
                </span>
                <span className="font-display text-xl font-bold text-primary tabular-nums">
                  {settings.resultsPublished
                    ? selectedSemester === 'All'
                      ? cumulativeGpa
                      : semesterGpa
                    : '—'}
                </span>
              </div>
            </div>
          </div>

          {!settings.resultsPublished ? (
            <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-10 text-center">
              <Award className="mx-auto h-8 w-8 text-outline" />
              <h2 className="mt-3 font-display text-lg font-semibold text-ink">
                Examination Results Unavailable
              </h2>
              <p className="mt-1 text-sm text-ink-variant">
                Examination results and performance summaries have not been published yet by the Office of the Registrar.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">Course</th>
                      <th className="px-4 py-3.5">Semester</th>
                      <th className="px-4 py-3.5 text-right">Credits</th>
                      <th className="px-4 py-3.5 text-right">Total %</th>
                      <th className="px-4 py-3.5 text-right">Grade</th>
                      <th className="px-5 py-3.5 text-right">Breakdown</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {filteredGrades.map((g) => (
                      <tr key={g.id} className="hover:bg-surface-low/60">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {g.courseCode}
                          </span>
                          <p className="font-medium text-ink">{g.courseTitle}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-variant">{g.term}</td>
                        <td className="px-4 py-3.5 text-right font-mono tabular-nums text-ink-variant">
                          {g.credits.toFixed(1)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-ink">
                          {g.currentPercent.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <StatusBadge
                            label={g.letterGrade}
                            tone={g.gradePoints >= 3.7 ? 'success' : 'primary'}
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedGradeDetail(g)}
                            className="min-h-[34px] rounded-md border border-outline-variant px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-low"
                          >
                            View Marks
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Official Academic Transcript Request & Tracking */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
              <h2 className="font-display text-lg font-semibold text-ink">
                Request Official Transcript
              </h2>
              <p className="mt-1 text-xs text-ink-variant">
                Submit a verified transcript request to the Office of the Registrar.
              </p>

              {transcriptError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{transcriptError}</span>
                </div>
              )}

              <form noValidate onSubmit={handleSubmitTranscript} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="tr-method" className="mb-1 block text-xs font-semibold text-ink">
                    Delivery Format
                  </label>
                  <select
                    id="tr-method"
                    value={transcriptMethod}
                    onChange={(e) =>
                      setTranscriptMethod(
                        e.target.value as 'Official PDF' | 'Sealed Campus Pickup'
                      )
                    }
                    className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  >
                    <option value="Official PDF">Official PDF</option>
                    <option value="Sealed Campus Pickup">Sealed Campus Pickup</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tr-rec" className="mb-1 block text-xs font-semibold text-ink">
                    Recipient / Institution *
                  </label>
                  <input
                    id="tr-rec"
                    type="text"
                    value={transcriptRecipient}
                    onChange={(e) => setTranscriptRecipient(e.target.value)}
                    placeholder="e.g. Ministry of Higher Education / Employer"
                    className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>

                <div>
                  <label htmlFor="tr-purp" className="mb-1 block text-xs font-semibold text-ink">
                    Purpose *
                  </label>
                  <input
                    id="tr-purp"
                    type="text"
                    value={transcriptPurpose}
                    onChange={(e) => setTranscriptPurpose(e.target.value)}
                    placeholder="e.g. Graduate fellowship application"
                    className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Transcript Request</span>
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Transcript Request Tracker
              </h2>
              {myTranscripts.length === 0 ? (
                <p className="text-sm text-ink-variant">No transcript requests submitted yet.</p>
              ) : (
                <div className="divide-y divide-outline-variant/60">
                  {myTranscripts.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">{req.recipient}</p>
                        <p className="mt-0.5 text-xs text-ink-variant">
                          {req.deliveryMethod} · {req.purpose} · Submitted {req.submittedDate}
                        </p>
                      </div>
                      <StatusBadge
                        label={req.status}
                        tone={
                          req.status === 'Ready'
                            ? 'success'
                            : req.status === 'Processing'
                              ? 'primary'
                              : 'warning'
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Tuition Fees & Payments (FCFA)
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Review your Semester 1 balance, pay installments via Mobile Money or Bank Card, and download receipts.
              </p>
            </div>
            {outstandingBalance > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(outstandingBalance));
                  setShowPayModal(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright sm:self-auto whitespace-nowrap"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>Pay Outstanding Fees</span>
              </button>
            )}
          </div>

          {/* Financial Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Total Term Tuition</p>
              <p className="mt-2 font-display text-2xl font-bold text-ink tabular-nums">
                {(myTuition?.amountDue || 0).toLocaleString()} FCFA
              </p>
              <p className="mt-1 text-xs text-ink-variant">Semester 1 · {activeProfile.department}</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Total Paid</p>
              <p className="mt-2 font-display text-2xl font-bold text-tertiary tabular-nums">
                {(myTuition?.amountPaid || 0).toLocaleString()} FCFA
              </p>
              <p className="mt-1 text-xs text-ink-variant">Verified in Registrar ledger</p>
            </div>
            <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5">
              <p className="text-xs font-medium text-ink-variant">Outstanding Balance</p>
              <p className="mt-2 font-display text-2xl font-bold text-ink tabular-nums">
                {outstandingBalance.toLocaleString()} FCFA
              </p>
              <div className="mt-2">
                <StatusBadge
                  label={outstandingBalance === 0 ? 'Fully Paid' : myTuition?.status || 'Pending'}
                  tone={outstandingBalance === 0 ? 'success' : 'warning'}
                />
              </div>
            </div>
          </div>

          {/* Payment History */}
          <section className="overflow-hidden rounded-xl border border-outline-variant/80 bg-surface-lowest">
            <div className="border-b border-outline-variant/60 px-5 py-4">
              <h2 className="font-display text-lg font-semibold text-ink">Payment History</h2>
            </div>
            {myPayments.length === 0 ? (
              <div className="p-8 text-center text-sm text-ink-variant">
                No fee payments recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/70 bg-surface-low text-xs font-semibold text-ink-variant">
                      <th className="px-5 py-3.5">Receipt / Ref</th>
                      <th className="px-4 py-3.5">Date</th>
                      <th className="px-4 py-3.5">Method</th>
                      <th className="px-4 py-3.5 text-right">Amount</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {myPayments.map((tx) => (
                      <tr key={tx.id} className="hover:bg-surface-low/50">
                        <td className="px-5 py-3.5">
                          <span className="font-mono text-xs font-semibold text-primary">
                            {tx.receiptNo}
                          </span>
                          <p className="text-xs text-ink-variant">{tx.reference}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-variant">{tx.date}</td>
                        <td className="px-4 py-3.5 text-xs font-medium text-ink">{tx.method}</td>
                        <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-ink">
                          {tx.amount.toLocaleString()} FCFA
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge
                            label={tx.status}
                            tone={
                              tx.status === 'Confirmed'
                                ? 'success'
                                : tx.status === 'Cancelled'
                                  ? 'neutral'
                                  : 'error'
                            }
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {tx.status === 'Confirmed' ? (
                            <button
                              type="button"
                              onClick={() => setActiveReceipt(tx)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-outline-variant px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface-low"
                            >
                              <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View Receipt</span>
                            </button>
                          ) : (
                            <span className="text-xs text-ink-variant">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'notices' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Announcements & Notifications
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Stay updated on Group 10 Academy bulletins and personal academic alerts.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-low p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setNoticeSegment('announcements')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  noticeSegment === 'announcements'
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                Announcements ({visibleAnnouncements.length})
              </button>
              <button
                type="button"
                onClick={() => setNoticeSegment('notifications')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  noticeSegment === 'notifications'
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                Notifications ({unreadNotifications} Unread)
              </button>
              <button
                type="button"
                onClick={() => setNoticeSegment('messages')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  noticeSegment === 'messages'
                    ? 'bg-surface-lowest text-ink shadow-sm'
                    : 'text-ink-variant hover:text-ink'
                }`}
              >
                Lecturer Q&amp;A
              </button>
            </div>
          </div>

          {noticeSegment === 'announcements' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-surface-low p-1 w-fit">
                {(['All', 'Academic', 'Deadline', 'Campus'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNoticeFilter(cat)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      noticeFilter === cat
                        ? 'bg-surface-lowest text-ink shadow-sm'
                        : 'text-ink-variant hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {visibleAnnouncements.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center text-sm text-ink-variant">
                  No announcements have been published in this category.
                </div>
              ) : (
                visibleAnnouncements.map((notice) => (
                  <article
                    key={notice.id}
                    className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                        <span className="font-semibold text-primary">{notice.audience}</span>
                        <span aria-hidden="true">·</span>
                        <span>{notice.date}</span>
                      </div>
                      <StatusBadge
                        label={notice.category}
                        tone={
                          notice.category === 'Deadline'
                            ? 'warning'
                            : notice.category === 'Academic'
                              ? 'primary'
                              : 'neutral'
                        }
                      />
                    </div>
                    <h2 className="mt-2 font-display text-lg font-semibold text-ink">
                      {notice.title}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-variant">{notice.body}</p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-ink">
                        Posted by {notice.authorName} · {notice.authorRole}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedAnnouncement(notice)}
                        className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-low"
                      >
                        Read Full Notice
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-ink-variant">
                  Click any notification to inspect full details or mark as read.
                </p>
                {unreadNotifications > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="min-h-[36px] rounded-lg border border-outline-variant bg-surface-lowest px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Mark All Read
                  </button>
                )}
              </div>

              {myNotifications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center text-sm text-ink-variant">
                  You have no notifications.
                </div>
              ) : (
                <div className="divide-y divide-outline-variant/60 rounded-xl border border-outline-variant/80 bg-surface-lowest">
                  {myNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                        !notif.read ? 'bg-surface-low/45' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-variant">
                          <span className="font-semibold text-primary">{notif.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{notif.date}</span>
                        </div>
                        <h3 className="mt-1 text-sm font-semibold text-ink">{notif.title}</h3>
                        <p className="mt-1 text-xs text-ink-variant">{notif.message}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge
                          label={notif.read ? 'Read' : 'Unread'}
                          tone={notif.read ? 'neutral' : 'primary'}
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedNotification(notif)}
                          className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-low"
                        >
                          Details
                        </button>
                        {!notif.read && (
                          <button
                            type="button"
                            onClick={() => markNotificationRead(notif.id)}
                            className="min-h-[36px] rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary-bright"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {noticeSegment === 'messages' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Ask Course Lecturer
                </h2>
                <form
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    const res = sendStudentMessage({
                      courseId: msgCourseId,
                      subject: msgSubject,
                      body: msgBody,
                    });
                    if (!res.ok) {
                      setFeedbackBanner({ tone: 'error', text: res.error || 'Could not send.' });
                      return;
                    }
                    setMsgSubject('');
                    setMsgBody('');
                    setFeedbackBanner({
                      tone: 'success',
                      text: 'Message delivered to your course lecturer inbox.',
                    });
                  }}
                  className="mt-4 space-y-3.5"
                >
                  <div>
                    <label htmlFor="sm-crs" className="mb-1 block text-xs font-semibold text-ink">
                      Course
                    </label>
                    <select
                      id="sm-crs"
                      value={msgCourseId}
                      onChange={(e) => setMsgCourseId(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    >
                      {enrolledCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.code} · {c.lecturerName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sm-sub" className="mb-1 block text-xs font-semibold text-ink">
                      Subject
                    </label>
                    <input
                      id="sm-sub"
                      type="text"
                      value={msgSubject}
                      onChange={(e) => setMsgSubject(e.target.value)}
                      placeholder="e.g. Clarification on Lab 3 Submission"
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="sm-body" className="mb-1 block text-xs font-semibold text-ink">
                      Question
                    </label>
                    <textarea
                      id="sm-body"
                      rows={3}
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      placeholder="Write your question..."
                      className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send to Lecturer</span>
                  </button>
                </form>
              </section>

              <section className="space-y-3 lg:col-span-7">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Your Lecturer Inquiries
                </h2>
                {lecturerMessages.filter((m) => m.studentId === activeStudentId).length === 0 ? (
                  <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center text-sm text-ink-variant">
                    No messages sent yet.
                  </div>
                ) : (
                  lecturerMessages
                    .filter((m) => m.studentId === activeStudentId)
                    .map((m) => (
                      <article
                        key={m.id}
                        className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-variant">
                          <span className="font-mono font-semibold text-primary">
                            {m.courseCode} · {m.lecturerName}
                          </span>
                          <StatusBadge
                            label={m.replyText ? 'Replied' : 'Sent'}
                            tone={m.replyText ? 'success' : 'warning'}
                          />
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-ink">{m.subject}</h3>
                        <p className="mt-1 text-xs text-ink-variant">{m.body}</p>
                        {m.replyText && (
                          <div className="mt-3 rounded-lg border border-[#b7e4d1] bg-[#e6f6ef]/70 p-3 text-xs text-[#006242]">
                            <p className="font-semibold">
                              Lecturer Reply ({m.repliedAt}):
                            </p>
                            <p className="mt-0.5">{m.replyText}</p>
                          </div>
                        )}
                      </article>
                    ))
                )}
              </section>
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
                Personal Profile & Account Security
              </h1>
              <p className="mt-1 text-sm text-ink-variant">
                Verify your Group 10 Academy records, update contact information, and manage your password.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditName(activeProfile.fullName);
                setEditPhone(activeProfile.phone);
                setEditAddress(activeProfile.address);
                setEditEmergency(activeProfile.emergencyContact);
                setProfileError(null);
                setIsEditingProfile((v) => !v);
              }}
              className="min-h-[42px] self-start rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright sm:self-auto"
            >
              {isEditingProfile ? 'Cancel Editing' : 'Update Profile'}
            </button>
          </div>

          {missingProfileFields.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#f4dbac] bg-[#fef6e6] p-4 text-xs font-medium text-[#9a5b00]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Missing profile information detected: <strong>{missingProfileFields.join(', ')}</strong>. Click &ldquo;Update Profile&rdquo; to complete your student record.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Personal Profile Card / Edit Form */}
            <section className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6 lg:col-span-7">
              <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                Student Record ({activeProfile.institutionalId})
              </h2>

              {isEditingProfile ? (
                <form noValidate onSubmit={handleSaveProfile} className="space-y-4">
                  {profileError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="p-name" className="mb-1 block text-xs font-semibold text-ink">
                        Full Name *
                      </label>
                      <input
                        id="p-name"
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                      />
                    </div>
                    <div>
                      <label htmlFor="p-phone" className="mb-1 block text-xs font-semibold text-ink">
                        Phone Number *
                      </label>
                      <input
                        id="p-phone"
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+237 6XX XXX XXX"
                        className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="p-addr" className="mb-1 block text-xs font-semibold text-ink">
                      Residential Address *
                    </label>
                    <input
                      id="p-addr"
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>

                  <div>
                    <label htmlFor="p-emg" className="mb-1 block text-xs font-semibold text-ink">
                      Emergency Contact
                    </label>
                    <input
                      id="p-emg"
                      type="text"
                      value={editEmergency}
                      onChange={(e) => setEditEmergency(e.target.value)}
                      placeholder="+237 6XX XXX XXX (Guardian)"
                      className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink hover:bg-surface-low"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              ) : (
                <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Full Name</dt>
                    <dd className="mt-1 font-semibold text-ink">{activeProfile.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Institutional Email</dt>
                    <dd className="mt-1 font-mono text-xs text-ink">{activeProfile.email}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Phone Number</dt>
                    <dd className="mt-1 font-mono text-xs text-ink">
                      {activeProfile.phone || 'Missing'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Emergency Contact</dt>
                    <dd className="mt-1 text-xs">
                      {activeProfile.emergencyContact ? (
                        <span className="font-mono text-ink">{activeProfile.emergencyContact}</span>
                      ) : (
                        <span className="font-semibold text-[#9a5b00]">
                          Missing — please add contact
                        </span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Residential Address</dt>
                    <dd className="mt-1 text-ink">{activeProfile.address || 'Missing'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Academic Program</dt>
                    <dd className="mt-1 text-ink">
                      {activeProfile.program} · Year {activeProfile.yearLevel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Department</dt>
                    <dd className="mt-1 text-ink">{activeProfile.department}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-ink-variant">Faculty Advisor</dt>
                    <dd className="mt-1 text-ink">{activeProfile.advisor}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Change Password & Access Control */}
            <section className="space-y-6 lg:col-span-5">
              <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-ink">Change Password</h2>
                </div>
                <p className="mt-1 text-xs text-ink-variant">
                  Minimum 8 characters including letters and numbers.
                </p>

                {pwdError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-[#f4b8b2] bg-error-container/60 p-3 text-xs font-medium text-error"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{pwdError}</span>
                  </div>
                )}

                <form noValidate onSubmit={handlePasswordSubmit} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="pwd-curr" className="mb-1 block text-xs font-semibold text-ink">
                      Current Password
                    </label>
                    <input
                      id="pwd-curr"
                      type="password"
                      value={currPwd}
                      onChange={(e) => setCurrPwd(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="pwd-new" className="mb-1 block text-xs font-semibold text-ink">
                      New Password
                    </label>
                    <input
                      id="pwd-new"
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="pwd-conf" className="mb-1 block text-xs font-semibold text-ink">
                      Confirm New Password
                    </label>
                    <input
                      id="pwd-conf"
                      type="password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                    />
                  </div>
                  <button
                    type="submit"
                    className="min-h-[42px] w-full rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                  >
                    Update Password
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-outline-variant/80 bg-surface-lowest p-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="font-display text-base font-semibold text-ink">
                    Access Control Verification
                  </h2>
                </div>
                <p className="mt-1 text-xs text-ink-variant">
                  Test role isolation, private record protection, or session expiry behavior.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => router.push('/admin')}
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Test Admin Route
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push('/lecturer')}
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Test Lecturer Route
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFeedbackBanner({
                        tone: 'error',
                        text: 'Access denied: Private student profiles and results for STU-2026-0428 (Princewill) are restricted.',
                      })
                    }
                    className="min-h-[36px] rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Test Peer Record Guard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      expireSession();
                      router.replace('/');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#f4b8b2] bg-error-container/40 px-3 py-1.5 text-xs font-semibold text-error hover:bg-error-container"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Simulate Session Expiry</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Submit Assignment Modal */}
      {submittingAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {submittingAssignment.courseCode}
                </span>
                <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                  Submit Assignment
                </h2>
                <p className="mt-0.5 text-xs text-ink-variant">{submittingAssignment.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittingAssignment(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSubmission} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="submission-note"
                  className="mb-1.5 block text-xs font-semibold text-ink"
                >
                  Submission Notes & Repository / Document Summary
                </label>
                <textarea
                  id="submission-note"
                  required
                  rows={4}
                  value={submissionNote}
                  onChange={(e) => setSubmissionNote(e.target.value)}
                  placeholder="Describe your completed solution, attached file reference, or test verification..."
                  className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink placeholder:text-outline focus:border-primary focus:bg-surface-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittingAssignment(null)}
                  className="min-h-[42px] rounded-lg border border-outline-variant px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Confirm Submission</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Detail Modal */}
      {selectedCourseDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {selectedCourseDetail.code} · {selectedCourseDetail.credits} Credits
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {selectedCourseDetail.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourseDetail(null)}
                aria-label="Close course details"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-variant">
              {selectedCourseDetail.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 rounded-lg border border-outline-variant/60 bg-surface-low p-4 text-xs">
              <div>
                <dt className="text-ink-variant">Assigned Lecturer</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {selectedCourseDetail.lecturerName}
                </dd>
              </div>
              <div>
                <dt className="text-ink-variant">Department</dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  {selectedCourseDetail.department}
                </dd>
              </div>
              <div>
                <dt className="text-ink-variant">Schedule</dt>
                <dd className="mt-0.5 font-semibold text-ink">{selectedCourseDetail.schedule}</dd>
              </div>
              <div>
                <dt className="text-ink-variant">Lecture Hall / Lab</dt>
                <dd className="mt-0.5 font-semibold text-ink">{selectedCourseDetail.room}</dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCourseDetail(null)}
                className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Drop Request Modal */}
      {requestingCourseId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">Drop Course Request</h2>
                <p className="mt-0.5 text-xs text-ink-variant">
                  Requires review from the Office of the Registrar.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestingCourseId(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmCourseDropRequest} className="mt-4 space-y-4">
              <div>
                <label htmlFor="req-reason" className="mb-1.5 block text-xs font-semibold text-ink">
                  Academic Justification
                </label>
                <textarea
                  id="req-reason"
                  required
                  rows={3}
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  placeholder="Provide degree audit or schedule rationale..."
                  className="w-full rounded-lg border border-outline-variant bg-surface p-3 text-sm text-ink placeholder:text-outline focus:border-primary focus:bg-surface-lowest focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRequestingCourseId(null)}
                  className="min-h-[42px] rounded-lg border border-outline-variant px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Marks Breakdown Modal */}
      {selectedGradeDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {selectedGradeDetail.courseCode} · {selectedGradeDetail.term}
                </span>
                <h2 className="mt-1 font-display text-lg font-semibold text-ink">
                  {selectedGradeDetail.courseTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGradeDetail(null)}
                aria-label="Close marks breakdown"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-5 space-y-3 rounded-lg border border-outline-variant/60 bg-surface-low p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-variant">Midterm Examination</dt>
                <dd className="font-mono font-semibold tabular-nums text-ink">
                  {selectedGradeDetail.midterm}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Continuous Coursework</dt>
                <dd className="font-mono font-semibold tabular-nums text-ink">
                  {selectedGradeDetail.coursework}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Final Examination</dt>
                <dd className="font-mono font-semibold tabular-nums text-ink">
                  {selectedGradeDetail.finalExam !== null
                    ? `${selectedGradeDetail.finalExam}%`
                    : 'Pending'}
                </dd>
              </div>
              <div className="flex justify-between border-t border-outline-variant/60 pt-3">
                <dt className="font-semibold text-ink">Final Weighted Grade</dt>
                <dd className="font-mono font-bold text-primary tabular-nums">
                  {selectedGradeDetail.currentPercent.toFixed(1)}% ({selectedGradeDetail.letterGrade})
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedGradeDetail(null)}
                className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fee Payment Gateway Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Pay School Fees (FCFA)
                </h2>
                <p className="mt-0.5 text-xs text-ink-variant">
                  Outstanding balance: {outstandingBalance.toLocaleString()} FCFA
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleFeePaymentAction('cancel')}
                aria-label="Cancel payment"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="pay-method" className="mb-1 block text-xs font-semibold text-ink">
                  Payment Method
                </label>
                <select
                  id="pay-method"
                  value={payMethod}
                  onChange={(e) =>
                    setPayMethod(e.target.value as PaymentTransaction['method'])
                  }
                  className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 text-sm text-ink"
                >
                  <option value="MTN Mobile Money">MTN Mobile Money (CM)</option>
                  <option value="Orange Money">Orange Money (CM)</option>
                  <option value="Bank Transfer / Card">Bank Transfer / Card</option>
                </select>
              </div>

              <div>
                <label htmlFor="pay-amt" className="mb-1 block text-xs font-semibold text-ink">
                  Amount (FCFA)
                </label>
                <input
                  id="pay-amt"
                  type="number"
                  min={1000}
                  max={outstandingBalance}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="pay-ref" className="mb-1 block text-xs font-semibold text-ink">
                  Account / Mobile Number
                </label>
                <input
                  id="pay-ref"
                  type="text"
                  value={payReference}
                  onChange={(e) => setPayReference(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-outline-variant bg-surface px-3 font-mono text-sm text-ink"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleFeePaymentAction('confirm')}
                  className="min-h-[44px] w-full rounded-lg bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-bright"
                >
                  Confirm & Pay {Number(payAmount || 0).toLocaleString()} FCFA
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleFeePaymentAction('fail')}
                    className="min-h-[40px] rounded-lg border border-[#f4b8b2] bg-error-container/40 px-3 text-xs font-semibold text-error hover:bg-error-container"
                  >
                    Simulate Gateway Fail
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFeePaymentAction('cancel')}
                    className="min-h-[40px] rounded-lg border border-outline-variant px-3 text-xs font-semibold text-ink hover:bg-surface-low"
                  >
                    Cancel Transaction
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold text-tertiary">
                  OFFICIAL PAYMENT RECEIPT
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-ink">
                  Group 10 Academy Bursary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                aria-label="Close receipt"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="mt-4 space-y-2.5 rounded-lg border border-outline-variant/60 bg-surface-low p-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-ink-variant">Receipt Number</dt>
                <dd className="font-mono font-semibold text-ink">{activeReceipt.receiptNo}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Student</dt>
                <dd className="font-semibold text-ink">
                  {activeReceipt.studentName} ({activeReceipt.studentId})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Payment Method</dt>
                <dd className="text-ink">{activeReceipt.method}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Reference</dt>
                <dd className="font-mono text-ink">{activeReceipt.reference}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-variant">Date</dt>
                <dd className="text-ink">{activeReceipt.date}</dd>
              </div>
              <div className="flex justify-between border-t border-outline-variant/60 pt-2.5 text-sm">
                <dt className="font-semibold text-ink">Amount Paid</dt>
                <dd className="font-mono font-bold text-tertiary tabular-nums">
                  {activeReceipt.amount.toLocaleString()} FCFA
                </dd>
              </div>
            </dl>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Announcement Modal */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-lg rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-primary">
                  {selectedAnnouncement.audience} · {selectedAnnouncement.date}
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  {selectedAnnouncement.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Close announcement"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-variant">
              {selectedAnnouncement.body}
            </p>
            <p className="mt-4 text-xs font-medium text-ink">
              Issued by {selectedAnnouncement.authorName} · {selectedAnnouncement.authorRole}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Details Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4">
          <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-primary">
                  {selectedNotification.category} · {selectedNotification.date}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-ink">
                  {selectedNotification.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                aria-label="Close notification details"
                className="rounded-lg p-1.5 text-ink-variant hover:bg-surface-low"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-variant">
              {selectedNotification.message}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              {!selectedNotification.read && (
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(selectedNotification.id);
                    setSelectedNotification({ ...selectedNotification, read: true });
                  }}
                  className="min-h-[40px] rounded-lg border border-outline-variant px-4 text-xs font-semibold text-ink hover:bg-surface-low"
                >
                  Mark as Read
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="min-h-[40px] rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-bright"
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
