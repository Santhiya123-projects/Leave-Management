import { CampusProvider, useCampus } from '@/src/lib/store';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AdminLayout } from '@/src/components/layout/AdminLayout';
import { ToastContainer } from '@/src/components/ui/ToastContainer';
import { HomePage } from '@/src/pages/HomePage';
import { AboutPage } from '@/src/pages/AboutPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { LeaveApplicationPage } from '@/src/pages/LeaveApplicationPage';
import { DashboardPage } from '@/src/pages/DashboardPage';
import { FacultyDashboardPage } from '@/src/pages/FacultyDashboardPage';
import { StudentDashboardPage } from '@/src/pages/StudentDashboardPage';
import { StudentsPage } from '@/src/pages/StudentsPage';
import { FacultyPage } from '@/src/pages/FacultyPage';
import { LeaveManagementPage } from '@/src/pages/LeaveManagementPage';
import { LeaveHistoryPage } from '@/src/pages/LeaveHistoryPage';
import { DepartmentsPage } from '@/src/pages/DepartmentsPage';
import { ReportsPage } from '@/src/pages/ReportsPage';
import { ClassAdvisorPage } from '@/src/pages/ClassAdvisorPage';
import { ClassAdvisorAssignmentPage } from '@/src/pages/ClassAdvisorAssignmentPage';
import { StaffLeavePage } from '@/src/pages/StaffLeavePage';
import { HodDashboardPage } from '@/src/pages/HodDashboardPage';
import { PrincipalDashboardPage } from '@/src/pages/PrincipalDashboardPage';

function AppRouter() {
  const { route } = useCampus();

  const isPublicRoute = route === '/' || route === '/about' || route === '/contact' || route === '/apply';

  if (isPublicRoute) {
    return (
      <PublicLayout>
        {route === '/' && <HomePage />}
        {route === '/about' && <AboutPage />}
        {route === '/contact' && <ContactPage />}
        {route === '/apply' && <LeaveApplicationPage />}
      </PublicLayout>
    );
  }

  return (
    <AdminLayout>
      {route === '/dashboard' && <DashboardPage />}
      {route === '/faculty-dashboard' && <FacultyDashboardPage initialView="overview" />}
      {route === '/faculty-requests' && <FacultyDashboardPage initialView="requests" />}
      {route === '/class-advisor' && <ClassAdvisorPage />}
      {route === '/advisor-assignments' && <ClassAdvisorAssignmentPage />}
      {route === '/hod-dashboard' && <HodDashboardPage />}
      {route === '/principal-dashboard' && <PrincipalDashboardPage />}
      {route === '/staff-leaves' && <StaffLeavePage />}
      {route === '/student-dashboard' && <StudentDashboardPage />}
      {route === '/students' && <StudentsPage />}
      {route === '/faculty' && <FacultyPage />}
      {route === '/leaves' && <LeaveManagementPage />}
      {route === '/history' && <LeaveHistoryPage />}
      {route === '/departments' && <DepartmentsPage />}
      {route === '/reports' && <ReportsPage />}
    </AdminLayout>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <AppRouter />
      <ToastContainer />
    </CampusProvider>
  );
}
