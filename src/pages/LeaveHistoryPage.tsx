import { useMemo, useState } from 'react';
import { Briefcase, Download, GraduationCap, Printer, Search } from 'lucide-react';
import { downloadCsv, formatShortDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import type { StaffLeaveStatus, StudentLeaveStatus } from '@/src/types/campus';
import { StatusText } from '@/src/components/ui/StatusText';

type ModuleMode = 'student' | 'staff';

export function LeaveHistoryPage() {
  const { data, pushToast } = useCampus();
  const [moduleMode, setModuleMode] = useState<ModuleMode>('student');
  const [selectedEntityId, setSelectedEntityId] = useState('All');
  const [studentStatusTab, setStudentStatusTab] = useState<'All' | StudentLeaveStatus>('All');
  const [staffStatusTab, setStaffStatusTab] = useState<'All' | StaffLeaveStatus>('All');
  const [query, setQuery] = useState('');

  const switchModule = (mode: ModuleMode) => {
    setModuleMode(mode);
    setSelectedEntityId('All');
    setStudentStatusTab('All');
    setStaffStatusTab('All');
    setQuery('');
  };

  // Student history data
  const studentCounts = useMemo(
    () => ({
      All: data.leaves.length,
      'Pending with Class Advisor': data.leaves.filter(
        (l) => l.status === 'Pending with Class Advisor'
      ).length,
      'Pending with HOD': data.leaves.filter((l) => l.status === 'Pending with HOD').length,
      Approved: data.leaves.filter((l) => l.status === 'Approved').length,
      Rejected: data.leaves.filter((l) => l.status === 'Rejected').length,
    }),
    [data.leaves]
  );

  const filteredStudent = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.leaves.filter((l) => {
      if (studentStatusTab !== 'All' && l.status !== studentStatusTab) return false;
      if (selectedEntityId !== 'All' && l.studentId !== selectedEntityId) return false;
      if (!q) return true;
      return `${l.applicationId} ${l.studentName} ${l.leaveType} ${l.advisorReviewedBy ?? ''} ${l.hodReviewedBy ?? ''} ${l.remarks ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [data.leaves, studentStatusTab, selectedEntityId, query]);

  // Staff history data
  const staffCounts = useMemo(
    () => ({
      All: data.staffLeaves.length,
      'Pending with HOD': data.staffLeaves.filter((l) => l.status === 'Pending with HOD').length,
      'Pending with Principal/Admin': data.staffLeaves.filter(
        (l) => l.status === 'Pending with Principal/Admin'
      ).length,
      Approved: data.staffLeaves.filter((l) => l.status === 'Approved').length,
      Rejected: data.staffLeaves.filter((l) => l.status === 'Rejected').length,
    }),
    [data.staffLeaves]
  );

  const filteredStaff = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.staffLeaves.filter((l) => {
      if (staffStatusTab !== 'All' && l.status !== staffStatusTab) return false;
      if (selectedEntityId !== 'All' && l.staffId !== selectedEntityId) return false;
      if (!q) return true;
      return `${l.applicationId} ${l.staffName} ${l.leaveType} ${l.hodReviewedBy ?? ''} ${l.principalReviewedBy ?? ''} ${l.remarks ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [data.staffLeaves, staffStatusTab, selectedEntityId, query]);

  const totalDays =
    moduleMode === 'student'
      ? filteredStudent.reduce((acc, item) => acc + item.days, 0)
      : filteredStaff.reduce((acc, item) => acc + item.days, 0);

  const handleExportCsv = () => {
    if (moduleMode === 'student') {
      downloadCsv(
        'smartcampus-student-leave-history.csv',
        [
          'Application ID',
          'Student ID',
          'Student Name',
          'Department',
          'Year',
          'Section',
          'Leave Type',
          'Applied Date',
          'From Date',
          'To Date',
          'Days',
          'Status',
          'Class Advisor',
          'Advisor Remarks',
          'HOD Reviewer',
          'HOD Remarks',
        ],
        filteredStudent.map((l) => [
          l.applicationId,
          l.studentId,
          l.studentName,
          l.department,
          l.year,
          l.section ?? 'A',
          l.leaveType,
          l.appliedDate,
          l.fromDate,
          l.toDate,
          l.days,
          l.status,
          l.advisorReviewedBy ?? '',
          l.advisorRemarks ?? '',
          l.hodReviewedBy ?? '',
          l.hodRemarks ?? l.remarks ?? '',
        ])
      );
      pushToast('CSV downloaded', `Exported ${filteredStudent.length} student leave records.`);
    } else {
      downloadCsv(
        'smartcampus-staff-leave-history.csv',
        [
          'Application ID',
          'Staff ID',
          'Staff Name',
          'Department',
          'Designation',
          'Leave Type',
          'Applied Date',
          'From Date',
          'To Date',
          'Days',
          'Status',
          'HOD Reviewer',
          'HOD Remarks',
          'Principal Reviewer',
          'Principal Remarks',
        ],
        filteredStaff.map((l) => [
          l.applicationId,
          l.staffId,
          l.staffName,
          l.department,
          l.designation,
          l.leaveType,
          l.appliedDate,
          l.fromDate,
          l.toDate,
          l.days,
          l.status,
          l.hodReviewedBy ?? '',
          l.hodRemarks ?? '',
          l.principalReviewedBy ?? '',
          l.principalRemarks ?? l.remarks ?? '',
        ])
      );
      pushToast('CSV downloaded', `Exported ${filteredStaff.length} staff leave records.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
            Leave History
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            {moduleMode === 'student' ? filteredStudent.length : filteredStaff.length}{' '}
            {moduleMode === 'student' ? 'student' : 'staff'} applications totaling {totalDays}{' '}
            requested day{totalDays === 1 ? '' : 's'}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm"
          >
            <Download className="w-4 h-4" />
            Export {moduleMode === 'student' ? 'Student' : 'Staff'} CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-sm"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Separate Module Switcher */}
      <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-slate-900 border border-[#172B75]/10 dark:border-slate-800 shadow-sm no-print">
        <button
          type="button"
          onClick={() => switchModule('student')}
          className={`sc-btn px-4 py-2 rounded-xl text-xs ${
            moduleMode === 'student' ? 'sc-btn-tab-active' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Student Leave History ({data.leaves.length})
        </button>
        <button
          type="button"
          onClick={() => switchModule('staff')}
          className={`sc-btn px-4 py-2 rounded-xl text-xs ${
            moduleMode === 'staff' ? 'sc-btn-tab-active' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Staff Leave History ({data.staffLeaves.length})
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 no-print">
        {moduleMode === 'student'
          ? (
              [
                { key: 'All', label: 'All' },
                { key: 'Pending with Class Advisor', label: 'With Advisor' },
                { key: 'Pending with HOD', label: 'With HOD' },
                { key: 'Approved', label: 'Approved' },
                { key: 'Rejected', label: 'Rejected' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStudentStatusTab(tab.key)}
                className={`sc-btn px-3.5 py-2 rounded-xl text-xs tabular-nums ${
                  studentStatusTab === tab.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                }`}
              >
                {tab.label} ({studentCounts[tab.key]})
              </button>
            ))
          : (
              [
                { key: 'All', label: 'All' },
                { key: 'Pending with HOD', label: 'With HOD' },
                { key: 'Pending with Principal/Admin', label: 'With Principal' },
                { key: 'Approved', label: 'Approved' },
                { key: 'Rejected', label: 'Rejected' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStaffStatusTab(tab.key)}
                className={`sc-btn px-3.5 py-2 rounded-xl text-xs tabular-nums ${
                  staffStatusTab === tab.key ? 'sc-btn-tab-active' : 'sc-btn-secondary'
                }`}
              >
                {tab.label} ({staffCounts[tab.key]})
              </button>
            ))}
      </div>

      {/* Filters */}
      <div className="sc-card p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3 no-print min-w-0">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${moduleMode} ID, name, leave type, reviewer, or remarks...`}
            className="sc-input w-full h-10 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={selectedEntityId}
          onChange={(e) => setSelectedEntityId(e.target.value)}
          aria-label={`Filter leave history by ${moduleMode}`}
          className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm outline-none sm:w-64"
        >
          <option value="All">All {moduleMode === 'student' ? 'Students' : 'Staff Members'}</option>
          {moduleMode === 'student'
            ? data.students.map((s) => (
                <option key={s.id} value={s.studentId}>
                  {s.name} ({s.studentId})
                </option>
              ))
            : data.faculty.map((f) => (
                <option key={f.id} value={f.facultyId}>
                  {f.name} ({f.facultyId})
                </option>
              ))}
        </select>
      </div>

      {/* History Table */}
      <div className="sc-card overflow-hidden print-card min-w-0">
        {moduleMode === 'student' ? (
          filteredStudent.length === 0 ? (
            <div className="py-14 text-center">
              <p className="font-display font-semibold text-slate-900 dark:text-white">
                No student leave history recorded for this selection
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Application ID</th>
                    <th className="px-4 py-3">Student &amp; Class</th>
                    <th className="px-4 py-3">Leave Type</th>
                    <th className="px-4 py-3">Dates</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3">Multi-Stage Audit Trail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudent.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5 font-mono-data text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {item.applicationId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {item.studentName}
                        </p>
                        <p className="text-xs text-slate-500 font-mono-data">
                          {item.studentId} · {item.department} · Sec {item.section ?? 'A'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {item.leaveType}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d)
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusText status={item.status} />
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300 max-w-sm space-y-1">
                        {item.decisionHistory && item.decisionHistory.length > 0 ? (
                          item.decisionHistory.map((h, idx) => (
                            <p key={`${h.date}-${idx}`} className="leading-snug">
                              <strong className="text-[#172B75] dark:text-indigo-200">
                                {h.role}:
                              </strong>{' '}
                              {h.actor} — {h.status}
                              {h.remarks ? ` (${h.remarks})` : ''}
                            </p>
                          ))
                        ) : (
                          <span className="text-slate-400">Submitted {formatShortDate(item.appliedDate)}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredStaff.length === 0 ? (
          <div className="py-14 text-center">
            <p className="font-display font-semibold text-slate-900 dark:text-white">
              No staff leave history recorded for this selection
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Application ID</th>
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Leave Type</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3">Multi-Stage Audit Trail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStaff.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-mono-data text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.applicationId}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {item.staffName}
                      </p>
                      <p className="text-xs text-slate-500 font-mono-data">
                        {item.staffId} · {item.department}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {item.leaveType}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                      {formatShortDate(item.fromDate)} – {formatShortDate(item.toDate)} ({item.days}d)
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusText status={item.status} />
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-300 max-w-sm space-y-1">
                      {item.decisionHistory && item.decisionHistory.length > 0 ? (
                        item.decisionHistory.map((h, idx) => (
                          <p key={`${h.date}-${idx}`} className="leading-snug">
                            <strong className="text-[#172B75] dark:text-indigo-200">
                              {h.role}:
                            </strong>{' '}
                            {h.actor} — {h.status}
                            {h.remarks ? ` (${h.remarks})` : ''}
                          </p>
                        ))
                      ) : (
                        <span className="text-slate-400">Submitted {formatShortDate(item.appliedDate)}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
