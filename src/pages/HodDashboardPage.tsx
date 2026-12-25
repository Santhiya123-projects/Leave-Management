import { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  FileText,
  Forward,
  GraduationCap,
  History,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react';
import { formatShortDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { LeaveApplication, StaffLeaveApplication } from '@/src/types/campus';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { Modal } from '@/src/components/ui/Modal';
import { StatusText } from '@/src/components/ui/StatusText';

export function HodDashboardPage() {
  const {
    data,
    session,
    activeHod,
    setActiveHodDepartment,
    setRole,
    navigate,
    hodReviewStudentLeave,
    hodReviewStaffLeave,
  } = useCampus();

  const [tab, setTab] = useState<'student_leaves' | 'staff_leaves' | 'students' | 'faculty' | 'history'>(
    'student_leaves'
  );
  const [selectedStudentLeave, setSelectedStudentLeave] = useState<LeaveApplication | null>(null);
  const [selectedStaffLeave, setSelectedStaffLeave] = useState<StaffLeaveApplication | null>(null);
  const [studentRemarks, setStudentRemarks] = useState('');
  const [studentRemarksError, setStudentRemarksError] = useState('');
  const [staffRemarks, setStaffRemarks] = useState('');
  const [staffRemarksError, setStaffRemarksError] = useState('');

  const dept = session.activeHodDepartment;

  const deptStudents = useMemo(
    () => data.students.filter((s) => s.department === dept),
    [data.students, dept]
  );
  const deptFaculty = useMemo(
    () => data.faculty.filter((f) => f.department === dept),
    [data.faculty, dept]
  );
  const deptStudentLeaves = useMemo(
    () => data.leaves.filter((l) => l.department === dept),
    [data.leaves, dept]
  );
  const deptStaffLeaves = useMemo(
    () => data.staffLeaves.filter((l) => l.department === dept),
    [data.staffLeaves, dept]
  );

  const studentPendingHod = deptStudentLeaves.filter((l) => l.status === 'Pending with HOD');
  const staffPendingHod = deptStaffLeaves.filter((l) => l.status === 'Pending with HOD');

  const historyItems = useMemo(() => {
    const stu = deptStudentLeaves
      .filter((l) => l.hodReviewedBy || l.status === 'Approved' || l.status === 'Rejected')
      .map((l) => ({
        id: l.id,
        applicationId: l.applicationId,
        category: 'Student Leave',
        applicant: `${l.studentName} (${l.year} Sec ${l.section})`,
        leaveType: l.leaveType,
        status: l.status,
        reviewer: l.hodReviewedBy ?? l.reviewedBy ?? '—',
        date: l.hodReviewedDate ?? l.reviewedDate ?? l.appliedDate,
        remarks: l.hodRemarks ?? l.remarks ?? '',
      }));
    const stf = deptStaffLeaves
      .filter((l) => l.hodReviewedBy || l.status === 'Approved' || l.status === 'Rejected')
      .map((l) => ({
        id: l.id,
        applicationId: l.applicationId,
        category: 'Staff Leave',
        applicant: `${l.staffName} (${l.designation})`,
        leaveType: l.leaveType,
        status: l.status,
        reviewer: l.hodReviewedBy ?? l.reviewedBy ?? '—',
        date: l.hodReviewedDate ?? l.reviewedDate ?? l.appliedDate,
        remarks: l.hodRemarks ?? l.remarks ?? '',
      }));
    return [...stu, ...stf].sort((a, b) => b.date.localeCompare(a.date));
  }, [deptStaffLeaves, deptStudentLeaves]);

  if (session.role !== 'hod' && session.role !== 'admin') {
    return (
      <div className="sc-card p-8 sm:p-12 text-center max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
          HOD Authorization Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Only a Head of Department or Administrator can approve department student leaves and
          forward staff leaves to the Principal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRole('hod')}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            Switch to HOD Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="sc-btn sc-btn-secondary px-5 py-2.5 rounded-xl text-sm"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleStudentDecision = (action: 'approve' | 'reject') => {
    if (!selectedStudentLeave) return;
    if (action === 'reject' && studentRemarks.trim().length < 3) {
      setStudentRemarksError('Please provide a mandatory rejection reason.');
      return;
    }
    setStudentRemarksError('');
    const res = hodReviewStudentLeave(selectedStudentLeave.id, action, studentRemarks);
    if (res.ok) {
      setSelectedStudentLeave(null);
      setStudentRemarks('');
    }
  };

  const handleStaffDecision = (action: 'forward' | 'reject') => {
    if (!selectedStaffLeave) return;
    if (action === 'reject' && staffRemarks.trim().length < 3) {
      setStaffRemarksError('Please provide a mandatory rejection reason.');
      return;
    }
    setStaffRemarksError('');
    const res = hodReviewStaffLeave(selectedStaffLeave.id, action, staffRemarks);
    if (res.ok) {
      setSelectedStaffLeave(null);
      setStaffRemarks('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#6639C6] to-[#8755E8] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.6)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-35" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge name={activeHod?.name ?? dept} size="lg" />
            <div className="min-w-0">
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Head of Department Dashboard
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight truncate">
                {activeHod?.name ?? `${dept} HOD`}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 truncate">
                Scoped to <strong>{dept}</strong> Department · Final Student Approval &amp; Staff
                Verification
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <label
              htmlFor="hod-dept-select"
              className="block text-[11px] font-medium text-indigo-100 mb-1"
            >
              Active Department
            </label>
            <select
              id="hod-dept-select"
              value={dept}
              onChange={(e) => setActiveHodDepartment(e.target.value)}
              className="h-10 w-full sm:w-64 px-3 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs text-white outline-none"
            >
              {data.departments.map((d) => (
                <option key={d.id} value={d.name} className="text-slate-900">
                  {d.name} ({d.hodName})
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Department Students',
            value: deptStudents.length,
            icon: GraduationCap,
            gradient: 'bg-gradient-royal-card',
            target: 'students' as const,
          },
          {
            label: 'Department Faculty',
            value: deptFaculty.length,
            icon: Users,
            gradient: 'bg-gradient-cyan-card',
            target: 'faculty' as const,
          },
          {
            label: 'Student Leaves Pending',
            value: studentPendingHod.length,
            icon: Clock3,
            gradient: 'bg-gradient-amber-card',
            target: 'student_leaves' as const,
          },
          {
            label: 'Staff Leaves Pending',
            value: staffPendingHod.length,
            icon: Briefcase,
            gradient: 'bg-gradient-violet-card',
            target: 'staff_leaves' as const,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setTab(card.target)}
              className={`${card.gradient} text-left rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] hover:-translate-y-1 active:scale-[0.985] transition-transform`}
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={card.value} />
              </p>
              <p className="text-xs font-medium text-white/90 mt-1">{card.label}</p>
            </button>
          );
        })}
      </section>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'student_leaves' as const, label: `Student Leave Approvals (${studentPendingHod.length})`, icon: GraduationCap },
          { key: 'staff_leaves' as const, label: `Staff Leave Approvals (${staffPendingHod.length})`, icon: Briefcase },
          { key: 'students' as const, label: `Dept Students (${deptStudents.length})`, icon: Users },
          { key: 'faculty' as const, label: `Dept Faculty (${deptFaculty.length})`, icon: Building2 },
          { key: 'history' as const, label: `Approval History (${historyItems.length})`, icon: History },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`sc-btn px-3.5 py-2 rounded-xl text-xs ${
                tab === item.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'student_leaves' && (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
              Student Leave Requests — {dept}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Applications verified by Class Advisor appear as &ldquo;Pending with HOD&rdquo; for
              your final approval or rejection.
            </p>
          </div>
          {deptStudentLeaves.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-500">
              No student leave applications in {dept}.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-5 py-3">App ID</th>
                    <th className="px-4 py-3">Student &amp; Class</th>
                    <th className="px-4 py-3">Leave Type</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Advisor Note</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {deptStudentLeaves.map((leave) => (
                    <tr key={leave.id}>
                      <td className="px-5 py-3 font-mono-data text-xs">{leave.applicationId}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-medium">{leave.studentName}</p>
                        <p className="text-xs text-slate-500 font-mono-data">
                          {leave.studentId} · {leave.year} Sec {leave.section}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{leave.leaveType}</td>
                      <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">
                        {formatShortDate(leave.fromDate)} – {formatShortDate(leave.toDate)} ({leave.days}d)
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 max-w-[200px] truncate">
                        {leave.advisorRemarks ?? 'Waiting for advisor'}
                      </td>
                      <td className="px-4 py-3"><StatusText status={leave.status} /></td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudentLeave(leave);
                            setStudentRemarks('');
                            setStudentRemarksError('');
                          }}
                          className={`sc-btn px-3 py-1.5 rounded-lg text-xs ${
                            leave.status === 'Pending with HOD'
                              ? 'sc-btn-primary'
                              : 'sc-btn-soft-primary'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {leave.status === 'Pending with HOD' ? 'Decide' : 'View'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'staff_leaves' && (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
              Staff Leave Requests — {dept}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify department staff leaves and forward to Principal/Admin for final decision.
            </p>
          </div>
          {deptStaffLeaves.length === 0 ? (
            <p className="p-10 text-center text-sm text-slate-500">
              No staff leave applications in {dept}.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-5 py-3">App ID</th>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Leave Type</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {deptStaffLeaves.map((leave) => (
                    <tr key={leave.id}>
                      <td className="px-5 py-3 font-mono-data text-xs">{leave.applicationId}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-medium">{leave.staffName}</p>
                        <p className="text-xs text-slate-500">{leave.staffId} · {leave.designation}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{leave.leaveType}</td>
                      <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">
                        {formatShortDate(leave.fromDate)} – {formatShortDate(leave.toDate)} ({leave.days}d)
                      </td>
                      <td className="px-4 py-3"><StatusText status={leave.status} /></td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStaffLeave(leave);
                            setStaffRemarks('');
                            setStaffRemarksError('');
                          }}
                          className={`sc-btn px-3 py-1.5 rounded-lg text-xs ${
                            leave.status === 'Pending with HOD'
                              ? 'sc-btn-primary'
                              : 'sc-btn-soft-primary'
                          }`}
                        >
                          {leave.status === 'Pending with HOD' ? (
                            <>
                              <Forward className="w-3.5 h-3.5" />
                              Verify
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'students' && (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-4 py-3">Register No.</th>
                  <th className="px-4 py-3">Year &amp; Section</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-5 py-3 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {deptStudents.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 font-mono-data text-xs">{s.studentId}</td>
                    <td className="px-4 py-3">{s.year} · Sec {s.section}</td>
                    <td className="px-4 py-3 text-xs tabular-nums">{s.phone}</td>
                    <td className="px-5 py-3 text-right font-mono-data text-xs">{s.attendanceRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'faculty' && (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">Faculty Member</th>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-5 py-3">Phone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {deptFaculty.map((f) => (
                  <tr key={f.id}>
                    <td className="px-5 py-3 font-medium">{f.name}</td>
                    <td className="px-4 py-3 font-mono-data text-xs">{f.facultyId}</td>
                    <td className="px-4 py-3 text-xs">{f.designation}</td>
                    <td className="px-4 py-3 text-xs">{f.email}</td>
                    <td className="px-5 py-3 text-xs tabular-nums">{f.phone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="sc-card overflow-hidden min-w-0">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3">App ID</th>
                  <th className="px-4 py-3">Module</th>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">HOD / Reviewer</th>
                  <th className="px-5 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {historyItems.map((row) => (
                  <tr key={`${row.category}-${row.id}`}>
                    <td className="px-5 py-3 font-mono-data text-xs">{row.applicationId}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-accent-primary">{row.category}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{row.applicant}</td>
                    <td className="px-4 py-3"><StatusText status={row.status} /></td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap">{row.reviewer} · {formatShortDate(row.date)}</td>
                    <td className="px-5 py-3 text-xs text-slate-600 dark:text-slate-300 max-w-xs truncate">{row.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* HOD Student Leave Decision Modal */}
      <Modal
        open={Boolean(selectedStudentLeave)}
        onClose={() => setSelectedStudentLeave(null)}
        title={selectedStudentLeave ? `Student Leave ${selectedStudentLeave.applicationId}` : ''}
        subtitle={
          selectedStudentLeave
            ? `${selectedStudentLeave.studentName} (${selectedStudentLeave.studentId}) · ${selectedStudentLeave.year} Sec ${selectedStudentLeave.section}`
            : ''
        }
        size="lg"
      >
        {selectedStudentLeave && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold">{selectedStudentLeave.leaveType} ({selectedStudentLeave.days}d)</span>
              <StatusText status={selectedStudentLeave.status} />
            </div>
            <p className="text-sm bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              {selectedStudentLeave.reason}
            </p>
            {selectedStudentLeave.advisorReviewedBy && (
              <div className="text-xs rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-900 p-3.5">
                <p className="font-semibold text-indigo-900 dark:text-indigo-200">
                  Verified by Class Advisor: {selectedStudentLeave.advisorReviewedBy} (
                  {selectedStudentLeave.advisorReviewedDate})
                </p>
                <p className="text-indigo-800 dark:text-indigo-300 mt-0.5">
                  {selectedStudentLeave.advisorRemarks}
                </p>
              </div>
            )}
            {selectedStudentLeave.documentName && (
              <div className="flex items-center gap-2.5 text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <FileText className="w-4 h-4 text-accent-primary shrink-0" />
                <span>{selectedStudentLeave.documentName}</span>
              </div>
            )}
            {selectedStudentLeave.status === 'Pending with HOD' ? (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <textarea
                  rows={3}
                  value={studentRemarks}
                  onChange={(e) => {
                    setStudentRemarks(e.target.value);
                    if (studentRemarksError) setStudentRemarksError('');
                  }}
                  aria-invalid={Boolean(studentRemarksError)}
                  placeholder="Enter HOD approval or rejection remarks..."
                  className="sc-input w-full p-3 text-sm"
                />
                {studentRemarksError && (
                  <p className="text-xs text-rose-600">{studentRemarksError}</p>
                )}
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStudentDecision('reject')}
                    className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-xs"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStudentDecision('approve')}
                    className="sc-btn sc-btn-success px-5 py-2 rounded-xl text-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Student Leave
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 pt-2">
                {selectedStudentLeave.status === 'Pending with Class Advisor'
                  ? 'Awaiting Class Advisor verification before HOD decision can be made.'
                  : `Final status recorded: ${selectedStudentLeave.status}.`}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* HOD Staff Leave Verification Modal */}
      <Modal
        open={Boolean(selectedStaffLeave)}
        onClose={() => setSelectedStaffLeave(null)}
        title={selectedStaffLeave ? `Staff Leave ${selectedStaffLeave.applicationId}` : ''}
        subtitle={
          selectedStaffLeave
            ? `${selectedStaffLeave.staffName} (${selectedStaffLeave.staffId}) · ${selectedStaffLeave.designation}`
            : ''
        }
        size="lg"
      >
        {selectedStaffLeave && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold">{selectedStaffLeave.leaveType} ({selectedStaffLeave.days}d)</span>
              <StatusText status={selectedStaffLeave.status} />
            </div>
            <p className="text-sm bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              {selectedStaffLeave.reason}
            </p>
            {selectedStaffLeave.status === 'Pending with HOD' ? (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <textarea
                  rows={3}
                  value={staffRemarks}
                  onChange={(e) => {
                    setStaffRemarks(e.target.value);
                    if (staffRemarksError) setStaffRemarksError('');
                  }}
                  aria-invalid={Boolean(staffRemarksError)}
                  placeholder="Add verification note for Principal/Admin (mandatory if rejecting)..."
                  className="sc-input w-full p-3 text-sm"
                />
                {staffRemarksError && <p className="text-xs text-rose-600">{staffRemarksError}</p>}
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStaffDecision('reject')}
                    className="sc-btn sc-btn-danger px-4 py-2 rounded-xl text-xs"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStaffDecision('forward')}
                    className="sc-btn sc-btn-primary px-5 py-2 rounded-xl text-xs"
                  >
                    <Forward className="w-4 h-4" />
                    Verify &amp; Forward to Principal
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>Current status: <strong>{selectedStaffLeave.status}</strong></p>
                {selectedStaffLeave.remarks && <p>Remarks: {selectedStaffLeave.remarks}</p>}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
