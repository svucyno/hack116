import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import PatientDashboard from './pages/PatientDashboard.jsx';
import LabDashboard from './pages/LabDashboard.jsx';
import Patients from './pages/Patients.jsx';
import PatientDetail from './pages/PatientDetail.jsx';
import Reports from './pages/Reports.jsx';
import UploadReport from './pages/UploadReport.jsx';
import Layout from './components/Layout.jsx';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

const RoleRoute = ({ roles, children }) => {
  const { user, hasRole } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!hasRole(...roles)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

const DashboardRouter = () => {
  const { user, hasRole } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (hasRole('admin')) {
    return <Navigate to="/admin" replace />;
  } else if (hasRole('doctor')) {
    return <Navigate to="/doctor" replace />;
  } else if (hasRole('patient')) {
    return <Navigate to="/patient" replace />;
  } else if (hasRole('lab_technician')) {
    return <Navigate to="/lab" replace />;
  }
  
  return <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={<DashboardRouter />} />
      
      <Route path="/admin" element={
        <RoleRoute roles={['admin']}>
          <Layout><AdminDashboard /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/doctor" element={
        <RoleRoute roles={['doctor']}>
          <Layout><DoctorDashboard /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/patient" element={
        <RoleRoute roles={['patient']}>
          <Layout><PatientDashboard /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/lab" element={
        <RoleRoute roles={['lab_technician']}>
          <Layout><LabDashboard /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/patients" element={
        <RoleRoute roles={['admin', 'doctor']}>
          <Layout><Patients /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/patients/:id" element={
        <RoleRoute roles={['admin', 'doctor', 'patient']}>
          <Layout><PatientDetail /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/reports" element={
        <RoleRoute roles={['admin', 'doctor', 'lab_technician']}>
          <Layout><Reports /></Layout>
        </RoleRoute>
      } />
      
      <Route path="/upload-report" element={
        <RoleRoute roles={['admin', 'doctor', 'lab_technician']}>
          <Layout><UploadReport /></Layout>
        </RoleRoute>
      } />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;