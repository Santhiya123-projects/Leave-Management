import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Forward,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  Search,
  ShieldAlert,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { formatShortDate } from '@/src/lib/exportUtils';
import { buildClassKey } from '@/src/lib/workflow';
import { useCampus } from '@/src/lib/store';
import type { LeaveApplication, Student, StudentLeaveStatus } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

export function ClassAdvisorPage() {
  const {
    data,
    session,
    activeFaculty,
    setActiveFacultyId,
    setRole,
    navigate,
    advisorReviewStudentLeave,
  } = useCampus();

  const [sectionTab, setSectionTab] = useState<'requests' | 'students'>('requests');
  const [statusTab, setStatusTab] = useState<StudentLeaveStatus>('Pending with Class Advisor');
  const [query, setQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [viewingLeave, setViewingLeave] = useState<LeaveApplication | null>(null);
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');

  // Restrict to faculty assigned to classes when switching in advisor view
  const assignedClasses = useMemo(
    () =>
      activeFaculty
        ? data.classAdvisors.filter((a) => a.advisorFacultyId === activeFaculty.facultyId)
        : [],
    [data.classAdvisors, activeFaculty]
  );

  const assignedClassKeys = useMemo(
    () => new Set(assignedClasses.map((a) => buildClassKey(a.department, a.year, a.section))),
    [assignedClasses]
  );

  // Class Advisors ONLY see students assigned to their classes (admins see all if inspecting)
  const myStudents = useMemo(() => {
    if (session.role === 'admin' && assignedClasses.length === 0) return data.students;
    return data.students.filter((s) =>
      assignedClassKeys.has(buildClassKey(s.department, s.year, s.section))
    );
  }, [assignedClassKeys, assignedClasses.length, data.students, session.role]);

  const myStudentIds = useMemo(
    () => new Set(myStudents.map((s) => s.studentId.toUpperCase())),
    [myStudents]
  );

  // Leave applications STRICTLY for assigned students
  const myLeaves = useMemo(
    () =>
      data.leaves.filter((l) => {
        if (session.role === 'admin' && assignedClasses.length === 0) return true;
        return (
          assignedClassKeys.has(buildClassKey(l.department, l.year, l.section)) ||
          myStudentIds.has(l.studentId.toUpperCase())
        );
      }),
    [assignedClassKeys, assignedClasses.length, data.leaves, myStudentIds, session.role]
  );

  const counts = useMemo(
    () => ({
      students: myStudents.length,
      pendingAdvisor: myLeaves.filter((l) => l.status === 'Pending with Class Advisor').length,
      pendingHod: myLeaves.filter((l) => l.status === 'Pending with HOD').length,
      approved: myLeaves.filter((l) => l.status === 'Approved').length,
      rejected: myLeaves.filter((l) => l.status === 'Rejected').length,
    }),
    [myLeaves, myStudents.length]
  );

  const filteredLeaves = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myLeaves.filter((l) => {
      if (l.status !== statusTab) return false;
      if (!q) return true;
      return `${l.applicationId} ${l.studentName} ${l.studentId} ${l.leaveType} ${l.year} ${l.section}`
        .toLowerCase()
        .includes(q);
    });
  }, [myLeaves, query, statusTab]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return myStudents.filter((s) => {
      if (!q) return true;
      return `${s.name} ${s.studentId} ${s.department} ${s.year} ${s.section} ${s.phone}`
        .toLowerCase()
        .includes(q);
    });
  }, [myStudents, query]);

  const selectedStudentHistory = useMemo(() => {
    if (!selectedStudent) return [];
    return data.leaves.filter(
      (l) => l.studentId.toUpperCase() === selectedStudent.studentId.toUpperCase()
    );
  }, [data.leaves, selectedStudent]);

  // Unique advisors for dropdown
  const advisorFacultyList = useMemo(() => {
    const ids = new Set(data.classAdvisors.map((a) => a.advisorFacultyId));
    const assigned = data.faculty.filter((f) => ids.has(f.facultyId));
    return assigned.length > 0 ? assigned : data.faculty;
  }, [data.classAdvisors, data.faculty]);

  const handleAction = (action: 'forward' | 'reject') => {
    if (!viewingLeave) return;
    if (action === 'reject' && remarks.trim().length < 3) {
      setRemarksError('A rejection reason is mandatory before rejecting a leave request.');
      return;
    }
    setRemarksError('');
    const res = advisorReviewStudentLeave(viewingLeave.id, action, remarks);
    if (res.ok) {
      setViewingLeave(null);
      setRemarks('');
    }
  };

  if (session.role !== 'class_advisor' && session.role !== 'admin') {
    return (
      <div className="sc-card p-8 sm:p-12 text-center max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
          Class Advisor Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          Only assigned Class Advisors (or Administrators) can access assigned class rosters and
          verify student leave applications.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRole('class_advisor')}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            Switch to Class Advisor
          </button>
          <button
            type="button"
            onClick={() => navigate(session.role === 'student' ? '/student-dashboard' : '/dashboard')}
            className="sc-btn sc-btn-secondary px-5 py-2.5 rounded-xl text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.6)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-40" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge name={activeFaculty?.name ?? 'Class Advisor'} size="lg" />
            <div className="min-w-0">
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide">
                Class Advisor Dashboard
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight truncate">
                {activeFaculty?.name ?? 'Select Class Advisor'}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 truncate">
                {assignedClasses.length > 0
                  ? assignedClasses
                      .map((c) => `${c.department} · ${c.year} Sec ${c.section}`)
                      .join('  |  ')
                  : 'No classes currently assigned to this faculty profile.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 shrink-0">
            <div>
              <label
                htmlFor="active-advisor-select"
                className="block text-[11px] font-medium text-indigo-100 mb-1"
              >
                Active Class Advisor
              </label>
              <select
                id="active-advisor-select"
                value={activeFaculty?.facultyId ?? ''}
                onChange={(e) => setActiveFacultyId(e.target.value)}
                className="h-10 w-full sm:w-64 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
              >
                {advisorFacultyList.map((f) => (
                  <option key={f.id} value={f.facultyId} className="text-slate-900">
                    {f.name} · {f.department}
                  </option>
                ))}
              </select>
            </div>
            {session.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/advisor-assignments')}
                className="sc-btn sc-btn-glass px-4 py-2.5 rounded-xl text-xs shrink-0"
              >
                Manage Assignments
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Assigned Students',
            value: counts.students,
            icon: GraduationCap,
            gradient: 'bg-gradient-royal-card',
            onClick: () => setSectionTab('students'),
          },
          {
            label: 'Pending Leave Requests',
            value: counts.pendingAdvisor,
            icon: Clock3,
            gradient: 'bg-gradient-amber-card',
            onClick: () => {
              setSectionTab('requests');
              setStatusTab('Pending with Class Advisor');
            },
          },
          {
            label: 'Approved Requests',
            value: counts.approved,
            icon: CheckCircle2,
            gradient: 'bg-gradient-emerald-card',
            onClick: () => {
              setSectionTab('requests');
              setStatusTab('Approved');
            },
          },
          {
            label: 'Rejected Requests',
            value: counts.rejected,
            icon: XCircle,
            gradient: 'bg-gradient-rose-card',
            onClick: () => {
              setSectionTab('requests');
              setStatusTab('Rejected');
            },
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className={`${card.gradient} text-left rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-1 active:scale-[0.985] transition-transform duration-200 cursor-pointer`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-xs font-medium text-white/90 mt-1">{card.label}</p>
            </button>
          );
        })}
      </section>

      {/* Main View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSectionTab('requests')}
            className={`sc-btn px-4 py-2 rounded-xl text-xs ${
              sectionTab === 'requests' ? 'sc-btn-tab-active' : 'sc-btn-secondary'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Leave Application Review ({counts.pendingAdvisor} pending)
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('students')}
            className={`sc-btn px-4 py-2 rounded-xl text-xs ${
              sectionTab === 'students' ? 'sc-btn-tab-active' : 'sc-btn-secondary'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Assigned Students ({counts.students})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              sectionTab === 'requests'
                ? 'Search leave ID, student, type...'
                : 'Search assigned student...'
            }
            className="sc-input w-full h-10 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {sectionTab === 'requests' ? (
        <div className="space-y-4">
          {/* Status Stage Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'Pending with Class Advisor', count: counts.pendingAdvisor, label: 'Pending with Class Advisor' },
                { key: 'Pending with HOD', count: counts.pendingHod, label: 'Forwarded to HOD' },
                { key: 'Approved', count: counts.approved, label: 'Approved' },
                { key: 'Rejected', count: counts.rejected, label: 'Rejected' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusTab(tab.key)}
                className={`sc-btn px-3.5 py-1.5 rounded-xl text-xs tabular-nums ${
                  statusTab === tab.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="sc-card overflow-hidden min-w-0">
            {filteredLeaves.length === 0 ? (
              <div className="py-14 px-6 text-center">
                <p className="font-display font-semibold text-[#172B75] dark:text-white">
                  No requests in &ldquo;{statusTab}&rdquo;
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Only leave applications submitted by students assigned to your class appear here.
                </p>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-display font-semibold text-[#172B75]/75 dark:text-slate-400">
                    <tr>
                      <th className="px-5 py-3.5">Application ID</th>
                      <th className="px-4 py-3.5">Student &amp; Class</th>
                      <th className="px-4 py-3.5">Leave Type</th>
                      <th className="px-4 py-3.5">Dates &amp; Days</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredLeaves.map((leave) => (
                      <tr key={leave.id} className="hover:bg-[#F5F7FF]/70 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5 font-mono-data text-xs font-medium text-[#172B75] dark:text-indigo-200 whitespace-nowrap">
                          {leave.applicationId}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {leave.studentName}
                          </p>
                          <p className="text-xs text-slate-500 font-mono-data">
                            {leave.studentId} · {leave.year} Sec {leave.section}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {leave.leaveType}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          {formatShortDate(leave.fromDate)} – {formatShortDate(leave.toDate)} ({leave.days}d)
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusText status={leave.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setViewingLeave(leave);
                                setRemarks(leave.advisorRemarks ?? '');
                                setRemarksError('');
                              }}
                              className={`sc-btn px-3 py-1.5 rounded-lg text-xs ${
                                leave.status === 'Pending with Class Advisor'
                                  ? 'sc-btn-primary'
                                  : 'sc-btn-soft-primary'
                              }`}
                            >
                              {leave.status === 'Pending with Class Advisor' ? (
                                <>
                                  <Forward className="w-3.5 h-3.5" />
                                  Review
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  View
                                </>
                              )}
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
      ) : (
        <div className="sc-card overflow-hidden min-w-0">
          {filteredStudents.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <p className="font-display font-semibold text-[#172B75] dark:text-white">
                No students assigned to this advisor
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Assign classes from the Admin Class Advisor Assignment screen.
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-display font-semibold text-[#172B75]/75 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Register No.</th>
                    <th className="px-4 py-3.5">Class</th>
                    <th className="px-4 py-3.5">Contact</th>
                    <th className="px-4 py-3.5 text-right">Attendance</th>
                    <th className="px-4 py-3.5 text-right">Leaves</th>
                    <th className="px-5 py-3.5 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map((stu) => {
                    const stuLeaves = data.leaves.filter(
                      (l) => l.studentId.toUpperCase() === stu.studentId.toUpperCase()
                    );
                    return (
                      <tr key={stu.id} className="hover:bg-[#F5F7FF]/70 dark:hover:bg-slate-800/40">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <AvatarBadge name={stu.name} src={stu.avatarUrl} size="sm" />
                            <div>
                              <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {stu.name}
                              </p>
                              <p className="text-xs text-slate-500">{stu.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono-data text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {stu.studentId}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {stu.department} · {stu.year} Sec {stu.section}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          {stu.phone}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data text-xs font-semibold">
                          {stu.attendanceRate.toFixed(1)}%
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono-data text-xs">
                          {stuLeaves.length}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(stu)}
                            className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View Profile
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
      )}

      {/* Review Leave Modal */}
      <Modal
        open={Boolean(viewingLeave)}
        onClose={() => setViewingLeave(null)}
        title={viewingLeave ? `Review ${viewingLeave.applicationId}` : ''}
        subtitle={
          viewingLeave
            ? `${viewingLeave.studentName} · ${viewingLeave.department} ${viewingLeave.year} Sec ${viewingLeave.section}`
            : ''
        }
        size="lg"
      >
        {viewingLeave && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-display font-semibold text-lg text-[#172B75] dark:text-white">
                  {viewingLeave.leaveType}
                </h3>
                <p className="text-xs text-slate-500 font-mono-data mt-0.5 tabular-nums">
                  {viewingLeave.studentId} · Applied {formatShortDate(viewingLeave.appliedDate)}
                  {viewingLeave.appliedTime ? ` ${viewingLeave.appliedTime}` : ''}
                </p>
              </div>
              <StatusText status={viewingLeave.status} />
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Duration</dt>
                <dd className="font-semibold tabular-nums">
                  {formatShortDate(viewingLeave.fromDate)} – {formatShortDate(viewingLeave.toDate)} ({viewingLeave.days} day{viewingLeave.days === 1 ? '' : 's'})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Contacts</dt>
                <dd className="text-xs font-medium tabular-nums mt-0.5">
                  Student: {viewingLeave.contactNumber} · Guardian: {viewingLeave.emergencyContact}
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Reason for Leave</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                {viewingLeave.reason}
              </p>
            </div>

            {viewingLeave.documentName && (
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1.5">Supporting Document</p>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  {viewingLeave.documentDataUrl ? (
                    <img
                      src={viewingLeave.documentDataUrl}
                      alt={viewingLeave.documentName}
                      className="w-16 h-16 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                    />
                  ) : (
                    <FileText className="w-6 h-6 text-accent-primary shrink-0" />
                  )}
                  <span className="text-sm font-medium truncate">{viewingLeave.documentName}</span>
                </div>
              </div>
            )}

            {viewingLeave.status === 'Pending with Class Advisor' ? (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <label
                    htmlFor="advisor-remarks-input"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
                  >
                    Verification Remarks (mandatory if rejecting)
                  </label>
                  <textarea
                    id="advisor-remarks-input"
                    rows={3}
                    value={remarks}
                    onChange={(e) => {
                      setRemarks(e.target.value);
                      if (remarksError) setRemarksError('');
                    }}
                    placeholder="Add document verification note or mandatory reason for rejection..."
                    className="sc-input w-full p-3 text-sm"
                  />
                  {remarksError && <p className="text-xs text-rose-600 mt-1">{remarksError}</p>}
                </div>
                <div className="flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleAction('reject')}
                    className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-xs"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject Request
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('forward')}
                    className="sc-btn sc-btn-primary px-5 py-2 rounded-xl text-xs"
                  >
                    <Forward className="w-4 h-4" />
                    Verify &amp; Forward to HOD
                  </button>
                </div>
              </div>
            ) : (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-accent-primary" />
                  Stage Completed — Current Status: {viewingLeave.status}
                </p>
                {viewingLeave.decisionHistory && viewingLeave.decisionHistory.length > 0 && (
                  <ul className="space-y-1.5">
                    {viewingLeave.decisionHistory.map((entry, idx) => (
                      <li
                        key={`${entry.date}-${idx}`}
                        className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                      >
                        <span>
                          <strong>{entry.stage ?? entry.status}</strong> by {entry.actor} —{' '}
                          {entry.remarks}
                        </span>
                        <span className="text-slate-400 tabular-nums shrink-0">
                          {entry.timestamp ?? formatShortDate(entry.date)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Assigned Student Profile & Leave History Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={selectedStudent?.name ?? ''}
        subtitle={
          selectedStudent
            ? `${selectedStudent.studentId} · ${selectedStudent.department} · ${selectedStudent.year} Sec ${selectedStudent.section}`
            : ''
        }
        size="lg"
      >
        {selectedStudent && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <AvatarBadge name={selectedStudent.name} src={selectedStudent.avatarUrl} size="lg" />
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-accent-primary" />
                  {selectedStudent.email}
                </p>
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-accent-primary" />
                  Student: {selectedStudent.phone} · Guardian: {selectedStudent.guardianPhone}
                </p>
                <p className="font-semibold text-[#172B75] dark:text-white tabular-nums">
                  Attendance Rate: {selectedStudent.attendanceRate.toFixed(1)}%
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-display font-semibold text-sm text-[#172B75] dark:text-white mb-3">
                Leave Application History ({selectedStudentHistory.length})
              </h3>
              {selectedStudentHistory.length === 0 ? (
                <p className="text-xs text-slate-500">No leave applications submitted yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {selectedStudentHistory.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#172B75] dark:text-slate-100">
                          {item.applicationId} · {item.leaveType} ({item.days}d)
                        </p>
                        <p className="text-slate-500 mt-0.5 tabular-nums">
                          {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)}
                        </p>
                        {item.remarks && (
                          <p className="text-slate-600 dark:text-slate-300 mt-1">{item.remarks}</p>
                        )}
                      </div>
                      <StatusText status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
