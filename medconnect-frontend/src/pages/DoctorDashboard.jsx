import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import { Users, FileText, Calendar, Activity } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="card">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

const DoctorDashboard = () => {
  const [stats, setStats] = useState({});
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getData();
      setStats(response.data.stats);
      setPatients(response.data.recentItems || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Doctor Dashboard</h1>
        <p className="text-gray-500">Manage your patients and reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Assigned Patients" value={stats.assignedPatients || 0} icon={Users} color="bg-blue-500" />
        <StatCard title="Total Reports" value={stats.totalReports || 0} icon={FileText} color="bg-green-500" />
        <StatCard title="Pending Reviews" value={stats.pendingReviews || 0} icon={Calendar} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Patients</h2>
            <Link to="/patients" className="text-primary-600 hover:underline text-sm">View All</Link>
          </div>
          <div className="space-y-4">
            {patients.length > 0 ? (
              patients.map((patient) => (
                <div key={patient.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="text-sm text-gray-500">Age: {patient.age} | {patient.gender}</p>
                    </div>
                  </div>
                  <Link to={`/patients/${patient.id}`} className="btn-secondary text-sm">
                    View
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No patients assigned</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/patients" className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <Users className="text-primary-600" />
              <span className="font-medium">View All Patients</span>
            </Link>
            <Link to="/reports" className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <FileText className="text-primary-600" />
              <span className="font-medium">View Reports</span>
            </Link>
            <Link to="/upload-report" className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <Activity className="text-primary-600" />
              <span className="font-medium">Upload New Report</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;