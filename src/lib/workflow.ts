import { todayLocalDate } from '@/src/lib/exportUtils';
import type {
  AcademicYear,
  AnyLeaveStatus,
  ClassSection,
  RoutePath,
  StaffLeaveStatus,
  StudentLeaveStatus,
  UserRole,
} from '@/src/types/campus';

export function buildClassKey(department: string, year: AcademicYear, section: ClassSection): string {
  return `${department}::${year}::${section}`;
}

export function isStudentLeavePending(status: AnyLeaveStatus): boolean {
  return (
    status === 'Pending' ||
    status === 'Pending with Class Advisor' ||
    status === 'Pending with HOD'
  );
}

export function isStaffLeavePending(status: StaffLeaveStatus): boolean {
  return status === 'Pending with HOD' || status === 'Pending with Principal/Admin';
}

export function nowDateString(): string {
  return todayLocalDate();
}

export function nowTimeString(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function nowTimestampLabel(): string {
  return `${nowDateString()} ${nowTimeString()}`;
}

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; homeRoute: RoutePath; description: string }
> = {
  student: {
    label: 'Student',
    shortLabel: 'Student',
    homeRoute: '/student-dashboard',
    description: 'Apply for leave, track approval stage, and view remarks',
  },
  class_advisor: {
    label: 'Class Advisor',
    shortLabel: 'Advisor',
    homeRoute: '/class-advisor',
    description: 'View assigned students and verify/forward or reject leaves',
  },
  faculty: {
    label: 'Faculty / Staff',
    shortLabel: 'Staff',
    homeRoute: '/staff-leaves',
    description: 'Apply for staff leave and track HOD & Principal approvals',
  },
  hod: {
    label: 'Head of Department',
    shortLabel: 'HOD',
    homeRoute: '/hod-dashboard',
    description: 'Approve student leaves and verify/forward staff leaves',
  },
  principal: {
    label: 'Principal',
    shortLabel: 'Principal',
    homeRoute: '/principal-dashboard',
    description: 'Final approval or rejection of forwarded staff leaves',
  },
  admin: {
    label: 'Administrator',
    shortLabel: 'Admin',
    homeRoute: '/dashboard',
    description: 'Full campus management, advisor assignments, and analytics',
  },
};

export function normalizeLegacyStudentStatus(status: string): StudentLeaveStatus {
  if (status === 'Approved') return 'Approved';
  if (status === 'Rejected') return 'Rejected';
  if (status === 'Pending with HOD') return 'Pending with HOD';
  return 'Pending with Class Advisor';
}
