import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService, reportService } from '../services/api';
import { Upload, FileText, CheckCircle, Clock } from 'lucide-react';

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

const LabDashboard = () => {
  const [stats, setStats] = useState({});
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getData();
      setStats(response.data.stats);
      setRecentUploads(response.data.recentItems || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'processed':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Processed</span>;
      case 'pending':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">Pending</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs">{status}</span>;
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Lab Technician Dashboard</h1>
        <p className="text-gray-500">Upload and process medical reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Reports Uploaded" value={stats.reportsUploaded || 0} icon={Upload} color="bg-blue-500" />
        <StatCard title="Processed" value={stats.processed || 0} icon={CheckCircle} color="bg-green-500" />
        <StatCard title="Pending Processing" value={stats.pending || 0} icon={Clock} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Uploads</h2>
            <Link to="/reports" className="text-primary-600 hover:underline text-sm">View All</Link>
          </div>
          <div className="space-y-4">
            {recentUploads.length > 0 ? (
              recentUploads.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{report.patients?.name || 'Unknown Patient'}</p>
                    <p className="text-sm text-gray-500">{report.report_type?.replace('_', ' ')}</p>
                  </div>
                  {getStatusBadge(report.status)}
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No uploads yet</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/upload-report" className="flex items-center gap-3 p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
              <div className="p-2 bg-primary-600 rounded-lg">
                <Upload className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-gray-900">Upload New Report</p>
                <p className="text-sm text-gray-500">Upload and process medical reports</p>
              </div>
            </Link>
            <Link to="/reports" className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="p-2 bg-gray-600 rounded-lg">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-gray-900">View All Reports</p>
                <p className="text-sm text-gray-500">Browse and manage uploaded reports</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LabDashboard;