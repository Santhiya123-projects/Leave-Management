export type LeaveType =
  | 'Medical Leave'
  | 'Casual Leave'
  | 'Emergency Leave'
  | 'On-Duty Leave'
  | 'Personal Leave';

export type StaffLeaveType =
  | 'Casual Leave'
  | 'Medical Leave'
  | 'Earned Leave'
  | 'Emergency Leave'
  | 'On-Duty Leave';

export type StudentLeaveStatus =
  | 'Pending with Class Advisor'
  | 'Pending with HOD'
  | 'Approved'
  | 'Rejected';

// Alias preserved for compatibility with existing components
export type LeaveStatus = StudentLeaveStatus;

export type StaffLeaveStatus =
  | 'Pending with HOD'
  | 'Pending with Principal/Admin'
  | 'Approved'
  | 'Rejected';

export type AnyLeaveStatus = StudentLeaveStatus | StaffLeaveStatus | 'Pending';

export type AcademicYear = '1st Year' | '2nd Year' | '3rd Year' | '4th Year';

export type ClassSection = 'A' | 'B';

export type UserRole =
  | 'student'
  | 'class_advisor'
  | 'faculty'
  | 'hod'
  | 'principal'
  | 'admin';

export type RoutePath =
  | '/'
  | '/about'
  | '/contact'
  | '/apply'
  | '/dashboard'
  | '/faculty-dashboard'
  | '/faculty-requests'
  | '/student-dashboard'
  | '/class-advisor'
  | '/advisor-assignments'
  | '/hod-dashboard'
  | '/principal-dashboard'
  | '/staff-leaves'
  | '/students'
  | '/faculty'
  | '/leaves'
  | '/history'
  | '/departments'
  | '/reports';

export interface UserSession {
  role: UserRole;
  activeFacultyId: string;
  activeStudentId: string;
  activeHodDepartment: string;
}

export interface LeaveDecisionEntry {
  status: AnyLeaveStatus | 'Submitted';
  actor: string;
  actorId?: string;
  role: UserRole;
  date: string;
  timestamp?: string;
  stage?: string;
  remarks: string;
}

export interface ClassAdvisorAssignment {
  id: string;
  department: string;
  year: AcademicYear;
  section: ClassSection;
  advisorFacultyId: string;
  advisorName: string;
  assignedDate: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  hodName: string;
  hodEmail: string;
  building: string;
  established: number;
  programs: string[];
  description: string;
  accentHex: string;
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  department: string;
  year: AcademicYear;
  section: ClassSection;
  email: string;
  phone: string;
  guardianPhone: string;
  avatarUrl?: string;
  attendanceRate: number;
  enrolledDate: string;
}

export interface Faculty {
  id: string;
  facultyId: string;
  name: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  specialization: string;
  joinedDate: string;
  avatarUrl?: string;
}

export interface LeaveApplication {
  id: string;
  applicationId: string;
  studentId: string;
  studentName: string;
  department: string;
  year: AcademicYear;
  section: ClassSection;
  leaveType: LeaveType;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  contactNumber: string;
  emergencyContact: string;
  documentName?: string;
  documentDataUrl?: string;
  status: StudentLeaveStatus;
  appliedDate: string;
  appliedTime?: string;
  // Class Advisor stage
  advisorReviewedBy?: string;
  advisorReviewedById?: string;
  advisorReviewedDate?: string;
  advisorReviewedTime?: string;
  advisorRemarks?: string;
  // HOD stage
  hodReviewedBy?: string;
  hodReviewedById?: string;
  hodReviewedDate?: string;
  hodReviewedTime?: string;
  hodRemarks?: string;
  // Latest reviewer summary (kept in sync for legacy views)
  reviewedBy?: string;
  reviewedById?: string;
  reviewedByRole?: UserRole;
  reviewedDate?: string;
  remarks?: string;
  decisionHistory?: LeaveDecisionEntry[];
}

export interface StaffLeaveApplication {
  id: string;
  applicationId: string;
  staffId: string;
  staffName: string;
  department: string;
  designation: string;
  leaveType: StaffLeaveType;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  contactNumber: string;
  documentName?: string;
  documentDataUrl?: string;
  status: StaffLeaveStatus;
  appliedDate: string;
  appliedTime?: string;
  // HOD stage
  hodReviewedBy?: string;
  hodReviewedById?: string;
  hodReviewedDate?: string;
  hodReviewedTime?: string;
  hodRemarks?: string;
  // Principal / Admin stage
  principalReviewedBy?: string;
  principalReviewedById?: string;
  principalReviewedDate?: string;
  principalReviewedTime?: string;
  principalRemarks?: string;
  // Latest summary
  reviewedBy?: string;
  reviewedById?: string;
  reviewedByRole?: UserRole;
  reviewedDate?: string;
  remarks?: string;
  decisionHistory?: LeaveDecisionEntry[];
}

export interface CampusNotification {
  id: string;
  title: string;
  message: string;
  targetRoles: UserRole[];
  targetUserId?: string;
  targetDepartment?: string;
  targetClassKey?: string;
  route: RoutePath;
  createdAt: string;
  read: boolean;
  category: 'student_leave' | 'staff_leave' | 'advisor';
}

export interface ActivityLog {
  id: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  category: 'leave' | 'staff_leave' | 'student' | 'faculty' | 'advisor' | 'contact';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface ColorPreset {
  id: string;
  name: string;
  hex: string;
  hoverHex: string;
  rgb: string;
}

export interface ThemeConfig {
  mode: 'light' | 'dark';
  primaryId: string;
  secondaryId: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'error' | 'info';
}

export interface CampusStoreData {
  departments: Department[];
  students: Student[];
  faculty: Faculty[];
  classAdvisors: ClassAdvisorAssignment[];
  leaves: LeaveApplication[];
  staffLeaves: StaffLeaveApplication[];
  notifications: CampusNotification[];
  activities: ActivityLog[];
  messages: ContactMessage[];
}
