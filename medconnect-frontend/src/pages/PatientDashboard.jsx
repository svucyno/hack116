import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService, aiService } from '../services/api';
import { FileText, Activity, AlertTriangle, TrendingUp } from 'lucide-react';

const PatientDashboard = () => {
  const [stats, setStats] = useState({});
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [healthSummary, setHealthSummary] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardService.getData();
      setStats(response.data.stats);
      setRecentReports(response.data.recentItems || []);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Health Dashboard</h1>
        <p className="text-gray-500">Welcome back! Here's your health overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">My Reports</p>
              <p className="text-2xl font-bold text-gray-900">{stats.myReports || 0}</p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">Health Status</p>
              <p className="text-2xl font-bold text-green-600">Good</p>
            </div>
            <div className="p-3 rounded-lg bg-green-500">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">AI Insights</p>
              <p className="text-2xl font-bold text-gray-900">Active</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-500">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {healthSummary && (
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Health Summary</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700">{healthSummary.assessment}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Reports</h2>
            <Link to="/reports" className="text-primary-600 hover:underline text-sm">View All</Link>
          </div>
          <div className="space-y-4">
            {recentReports.length > 0 ? (
              recentReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{report.report_type?.replace('_', ' ')}</p>
                    <p className="text-sm text-gray-500">{new Date(report.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${getSeverityColor(report.ai_summary?.severity)}`}>
                    {report.ai_summary?.severity || 'Normal'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No reports yet</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Health Tips</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <Activity className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Stay Active</p>
                <p className="text-sm text-gray-600">Regular exercise improves overall health</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">Regular Checkups</p>
                <p className="text-sm text-gray-600">Stay up to date with your medical reports</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">AI Insights</p>
                <p className="text-sm text-gray-600">Check your AI-generated health summaries</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;