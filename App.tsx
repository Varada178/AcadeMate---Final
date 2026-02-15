

import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminFaculty } from './pages/admin/AdminFaculty';
import { AdminStudents } from './pages/admin/AdminStudents';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminAttendanceWarnings } from './pages/admin/AdminAttendanceWarnings';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminSettings } from './pages/admin/AdminSettings';
import { StudentPerformanceDetail } from './pages/admin/StudentPerformanceDetail';
import { TeacherPerformanceDetail } from './pages/admin/TeacherPerformanceDetail';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TeacherOverview } from './pages/teacher/TeacherOverview';
import { TeacherStudents } from './pages/teacher/TeacherStudents';
import { TeacherAttendance } from './pages/teacher/TeacherAttendance';
import { TeacherMarks } from './pages/teacher/TeacherMarks';
import { TeacherExams } from './pages/teacher/TeacherExams';
import { TeacherEvents } from './pages/teacher/TeacherEvents';
import { TeacherReports } from './pages/teacher/TeacherReports';
import { TeacherSettings } from './pages/teacher/TeacherSettings';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { StudentAssignments } from './pages/student/StudentAssignments';
import { StudentMarks } from './pages/student/StudentMarks';
import { StudentAttendance } from './pages/student/StudentAttendance';
import { StudentExams } from './pages/student/StudentExams';
import { StudentEvents } from './pages/student/StudentEvents';
import { StudentProfile } from './pages/student/StudentProfile';
import { useAuthStore } from './store/authStore';
import { Role } from './types';

const ProtectedRoute = ({ children, role }: { children?: React.ReactNode; role?: Role }) => {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" />;
  }

  if (role && user.role !== role) {
    if (user.role === 'ADMIN') return <Navigate to="/admin" />;
    if (user.role === 'TEACHER') return <Navigate to="/teacher" />;
    return <Navigate to="/student" />;
  }

  return <>{children}</>;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute role="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/faculty" element={
          <ProtectedRoute role="ADMIN">
            <AdminFaculty />
          </ProtectedRoute>
        } />
        <Route path="/admin/students" element={
          <ProtectedRoute role="ADMIN">
            <AdminStudents />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute role="ADMIN">
            <AdminAnalytics />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics/student/:id" element={
          <ProtectedRoute role="ADMIN">
            <StudentPerformanceDetail />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics/teacher/:id" element={
          <ProtectedRoute role="ADMIN">
            <TeacherPerformanceDetail />
          </ProtectedRoute>
        } />
        <Route path="/admin/warnings" element={
          <ProtectedRoute role="ADMIN">
            <AdminAttendanceWarnings />
          </ProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <ProtectedRoute role="ADMIN">
            <AdminReports />
          </ProtectedRoute>
        } />
        <Route path="/admin/settings" element={
          <ProtectedRoute role="ADMIN">
            <AdminSettings />
          </ProtectedRoute>
        } />

        {/* Teacher Routes */}
        <Route path="/teacher" element={
          <ProtectedRoute role="TEACHER">
            <TeacherOverview />
          </ProtectedRoute>
        } />
         <Route path="/teacher/students" element={
          <ProtectedRoute role="TEACHER">
            <TeacherStudents />
          </ProtectedRoute>
        } />
         <Route path="/teacher/attendance" element={
          <ProtectedRoute role="TEACHER">
            <TeacherAttendance />
          </ProtectedRoute>
        } />
        <Route path="/teacher/marks" element={
          <ProtectedRoute role="TEACHER">
            <TeacherMarks />
          </ProtectedRoute>
        } />
        <Route path="/teacher/assignments" element={
          <ProtectedRoute role="TEACHER">
            <TeacherDashboard /> 
          </ProtectedRoute>
        } />
        <Route path="/teacher/exams" element={
          <ProtectedRoute role="TEACHER">
            <TeacherExams /> 
          </ProtectedRoute>
        } />
        <Route path="/teacher/events" element={
          <ProtectedRoute role="TEACHER">
            <TeacherEvents /> 
          </ProtectedRoute>
        } />
        <Route path="/teacher/reports" element={
          <ProtectedRoute role="TEACHER">
            <TeacherReports /> 
          </ProtectedRoute>
        } />
        <Route path="/teacher/settings" element={
          <ProtectedRoute role="TEACHER">
            <TeacherSettings /> 
          </ProtectedRoute>
        } />

        {/* Student Routes */}
        <Route path="/student" element={
          <ProtectedRoute role="STUDENT">
            <StudentDashboard />
          </ProtectedRoute>
        } />
        <Route path="/student/profile" element={
          <ProtectedRoute role="STUDENT">
            <StudentProfile />
          </ProtectedRoute>
        } />
        <Route path="/student/assignments" element={
          <ProtectedRoute role="STUDENT">
            <StudentAssignments />
          </ProtectedRoute>
        } />
        <Route path="/student/marks" element={
          <ProtectedRoute role="STUDENT">
            <StudentMarks />
          </ProtectedRoute>
        } />
        <Route path="/student/attendance" element={
          <ProtectedRoute role="STUDENT">
            <StudentAttendance />
          </ProtectedRoute>
        } />
        <Route path="/student/exams" element={
          <ProtectedRoute role="STUDENT">
            <StudentExams />
          </ProtectedRoute>
        } />
        <Route path="/student/events" element={
          <ProtectedRoute role="STUDENT">
            <StudentEvents />
          </ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;