import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientService, reportService, aiService } from '../services/api';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';

const UploadReport = () => {
  const [patients, setPatients] = useState([]);
  const [reportTypes, setReportTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    patient_id: '',
    report_type: '',
    notes: ''
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [patientsRes, typesRes] = await Promise.all([
        patientService.getAll(),
        reportService.getTypes()
      ]);
      setPatients(patientsRes.data.patients || []);
      setReportTypes(typesRes.data.types || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.patient_id || !formData.report_type) {
      setError('Please select patient and report type');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('patient_id', formData.patient_id);
      formDataToSend.append('report_type', formData.report_type);
      formDataToSend.append('notes', formData.notes || '');
      if (file) {
        formDataToSend.append('file', file);
      }

      const response = await reportService.upload(formDataToSend);
      setUploadSuccess(true);

      if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
        setProcessing(true);
        try {
          const aiResponse = await aiService.processReport(response.data.report.id);
          setAiResult(aiResponse.data.analysis);
        } catch (aiError) {
          console.log('AI processing skipped');
        } finally {
          setProcessing(false);
        }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to upload report');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFormData({ patient_id: '', report_type: '', notes: '' });
    setFile(null);
    setFilePreview(null);
    setUploadSuccess(false);
    setAiResult(null);
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  if (uploadSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Report Uploaded Successfully!</h2>
          <p className="text-gray-500 mb-6">The report has been uploaded and attached to the patient.</p>

          {aiResult && (
            <div className="text-left bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">AI Analysis</h3>
              <p className="text-gray-700 mb-2">{aiResult.summary}</p>
              {aiResult.key_findings?.length > 0 && (
                <div className="mb-2">
                  <p className="text-sm font-medium text-gray-600">Key Findings:</p>
                  <ul className="list-disc list-inside text-sm text-gray-700">
                    {aiResult.key_findings.map((finding, i) => (
                      <li key={i}>{finding}</li>
                    ))}
                  </ul>
                </div>
              )}
              {aiResult.severity && (
                <div className={`inline-block px-3 py-1 rounded text-sm ${
                  aiResult.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  aiResult.severity === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {aiResult.severity.toUpperCase()} - {aiResult.severity === 'critical' ? 'Requires Immediate Attention' : aiResult.severity === 'warning' ? 'Follow Up Recommended' : 'Normal'}
                </div>
              )}
            </div>
          )}

          {processing && (
            <div className="flex items-center justify-center gap-2 text-gray-500 mb-4">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
              Processing with AI...
            </div>
          )}

          <button onClick={resetForm} className="btn-primary">
            Upload Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Upload Report</h1>
        <p className="text-gray-500">Upload and process medical reports with AI</p>
      </div>

      <div className="card">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-lg mb-4">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label">Patient *</label>
            <select
              name="patient_id"
              value={formData.patient_id}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Patient</option>
              {patients.map(patient => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} (Age: {patient.age})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Report Type *</label>
            <select
              name="report_type"
              value={formData.report_type}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="">Select Report Type</option>
              {reportTypes.map(type => (
                <option key={type} value={type}>{type.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Report File (Optional)</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
              <input
                type="file"
                onChange={handleFileChange}
                accept="image/*,.pdf"
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {filePreview ? (
                  <div className="relative">
                    {file.type.startsWith('image/') ? (
                      <img src={filePreview} alt="Preview" className="max-h-48 mx-auto rounded" />
                    ) : (
                      <div className="flex items-center justify-center gap-2 text-gray-600">
                        <FileText size={40} />
                        <span>{file.name}</span>
                      </div>
                    )}
                    <p className="text-sm text-gray-500 mt-2">Click to change file</p>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-gray-600">Click to upload or drag and drop</p>
                    <p className="text-sm text-gray-500">PNG, JPG, PDF up to 10MB</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="label">Notes (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input-field"
              rows="3"
              placeholder="Add any additional notes..."
            />
          </div>

          <button
            type="submit"
            disabled={uploading || processing}
            className="btn-primary w-full py-3"
          >
            {uploading ? 'Uploading...' : processing ? 'Processing with AI...' : 'Upload Report'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadReport;