import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { patientService, reportService, aiService } from '../services/api';
import { ArrowLeft, FileText, Activity, AlertTriangle, Brain, Download } from 'lucide-react';

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiSummary, setAiSummary] = useState(null);
  const [riskAnalysis, setRiskAnalysis] = useState(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadPatientData();
  }, [id]);

  const loadPatientData = async () => {
    try {
      const [patientRes, reportsRes] = await Promise.all([
        patientService.getOne(id),
        reportService.getAll(id)
      ]);
      setPatient(patientRes.data.patient);
      setReports(reportsRes.data.reports || []);
      
      try {
        const summaryRes = await aiService.getSummary(id);
        setAiSummary(summaryRes.data.summary);
      } catch (e) {
        console.log('AI summary not available');
      }
    } catch (error) {
      console.error('Failed to load patient:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessReport = async (reportId) => {
    setProcessing(true);
    try {
      await aiService.processReport(reportId);
      loadPatientData();
    } catch (error) {
      alert('Failed to process report');
    } finally {
      setProcessing(false);
    }
  };

  const handleRiskAnalysis = async () => {
    try {
      const response = await aiService.getRiskAnalysis(id);
      setRiskAnalysis(response.data.risk_analysis);
    } catch (error) {
      alert('Failed to get risk analysis');
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  if (!patient) {
    return <div className="text-center py-8 text-gray-500">Patient not found</div>;
  }

  return (
    <div>
      <Link to="/patients" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft size={20} /> Back to Patients
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{patient.name}</h1>
                <p className="text-gray-500">Patient ID: {patient.id.substring(0, 8)}...</p>
              </div>
              {patient.blood_type && (
                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                  {patient.blood_type}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">Age</p>
                <p className="font-medium">{patient.age} years</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Gender</p>
                <p className="font-medium capitalize">{patient.gender}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">{patient.phone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium">{patient.address || '-'}</p>
              </div>
            </div>
            {(patient.allergies || patient.medical_conditions) && (
              <div className="mt-4 pt-4 border-t">
                <div className="grid grid-cols-2 gap-4">
                  {patient.allergies && (
                    <div>
                      <p className="text-sm text-gray-500">Allergies</p>
                      <p className="font-medium text-red-600">{patient.allergies}</p>
                    </div>
                  )}
                  {patient.medical_conditions && (
                    <div>
                      <p className="text-sm text-gray-500">Medical Conditions</p>
                      <p className="font-medium">{patient.medical_conditions}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Medical Reports</h2>
            </div>
            {reports.length > 0 ? (
              <div className="space-y-4">
                {reports.map((report) => (
                  <div key={report.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{report.report_type?.replace('_', ' ')}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(report.created_at).toLocaleDateString()} | Uploaded by {report.uploader?.name || 'Unknown'}
                        </p>
                        {report.file_url && (
                          <a href={report.file_url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm flex items-center gap-1 mt-2">
                            <Download size={14} /> View File
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {report.ai_summary?.severity && (
                          <span className={`px-2 py-1 rounded text-xs ${getSeverityBadge(report.ai_summary.severity)}`}>
                            {report.ai_summary.severity}
                          </span>
                        )}
                        {!report.ai_summary && (
                          <button
                            onClick={() => handleProcessReport(report.id)}
                            disabled={processing}
                            className="text-xs bg-primary-100 text-primary-600 px-2 py-1 rounded hover:bg-primary-200"
                          >
                            {processing ? 'Processing...' : 'AI Analyze'}
                          </button>
                        )}
                      </div>
                    </div>
                    {report.ai_summary && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-sm font-medium text-gray-700">AI Summary: {report.ai_summary.summary}</p>
                        {report.ai_summary.key_findings?.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500">Key Findings:</p>
                            <ul className="text-sm text-gray-700 list-disc list-inside">
                              {report.ai_summary.key_findings.map((finding, i) => (
                                <li key={i}>{finding}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No reports available</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {aiSummary && (
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="text-purple-600" />
                <h2 className="text-lg font-semibold text-gray-900">AI Health Summary</h2>
              </div>
              <p className="text-gray-700 mb-4">{aiSummary.assessment}</p>
              {aiSummary.recommendations?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Recommendations:</p>
                  <ul className="space-y-1">
                    {aiSummary.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-primary-600">•</span> {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="text-green-600" />
              <h2 className="text-lg font-semibold text-gray-900">Risk Analysis</h2>
            </div>
            {!riskAnalysis ? (
              <button onClick={handleRiskAnalysis} className="btn-primary w-full">
                Generate Risk Analysis
              </button>
            ) : (
              <div>
                <div className={`px-3 py-2 rounded-lg mb-4 text-center font-medium ${
                  riskAnalysis.overall_risk_level === 'high' ? 'bg-red-100 text-red-800' :
                  riskAnalysis.overall_risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {riskAnalysis.overall_risk_level.toUpperCase()} Risk
                </div>
                {riskAnalysis.risk_factors?.length > 0 && (
                  <div className="space-y-2">
                    {riskAnalysis.risk_factors.map((factor, i) => (
                      <div key={i} className="p-2 bg-gray-50 rounded text-sm">
                        <p className="font-medium">{factor.condition}</p>
                        <p className="text-gray-500">{factor.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="text-orange-600" />
              <h2 className="text-lg font-semibold text-gray-900">FHIR Data</h2>
            </div>
            <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
              {JSON.stringify(patient.fhir_json, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;