const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const supabase = require('../config/supabase');

const processReport = async (req, res) => {
  try {
    const { report_id } = req.body;

    if (!report_id) {
      return res.status(400).json({ error: 'Report ID is required' });
    }

    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('*, patients(*)')
      .eq('id', report_id)
      .single();

    if (reportError || !report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    let extractedText = report.extracted_text;
    
    if (!extractedText && report.file_url) {
      try {
        const { data: fileData } = await supabase.storage
          .from('reports')
          .download(report.file_url.split('/').pop());
        
        const buffer = Buffer.from(await fileData.arrayBuffer());
        extractedText = await aiService.performOCR(buffer);
      } catch (ocrError) {
        console.error('OCR failed:', ocrError);
        extractedText = 'OCR processing failed';
      }
    }

    const analysis = await aiService.analyzeReport(extractedText, report.report_type);

    const { data: updatedReport, error: updateError } = await supabase
      .from('reports')
      .update({
        extracted_text: extractedText,
        ai_summary: analysis,
        status: 'processed'
      })
      .eq('id', report_id)
      .select()
      .single();

    if (updateError) {
      return res.status(400).json({ error: updateError.message });
    }

    res.json({ 
      message: 'Report processed successfully', 
      report: updatedReport,
      analysis 
    });
  } catch (error) {
    console.error('Process report error:', error);
    res.status(500).json({ error: 'Failed to process report' });
  }
};

const getSummary = async (req, res) => {
  try {
    const { patient_id } = req.params;

    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patient_id)
      .single();

    if (patientError || !patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const { data: reports } = await supabase
      .from('reports')
      .select('*')
      .eq('patient_id', patient_id)
      .order('created_at', { ascending: false })
      .limit(10);

    const summary = await aiService.generatePatientSummary(patient, reports);

    res.json({ summary, reports_count: reports.length });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
};

const getRiskAnalysis = async (req, res) => {
  try {
    const { patient_id } = req.params;

    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patient_id)
      .single();

    if (patientError || !patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const { data: reports } = await supabase
      .from('reports')
      .select('ai_summary')
      .eq('patient_id', patient_id)
      .order('created_at', { ascending: false })
      .limit(5);

    const patientData = {
      ...patient,
      recent_reports: reports.map(r => r.ai_summary?.summary).filter(Boolean).join('; ')
    };

    const riskAnalysis = await aiService.riskAnalysis(patientData);

    res.json({ risk_analysis: riskAnalysis });
  } catch (error) {
    console.error('Risk analysis error:', error);
    res.status(500).json({ error: 'Failed to perform risk analysis' });
  }
};

const classifyReport = async (req, res) => {
  try {
    const { report_id } = req.body;

    if (!report_id) {
      return res.status(400).json({ error: 'Report ID is required' });
    }

    const { data: report, error } = await supabase
      .from('reports')
      .select('extracted_text')
      .eq('id', report_id)
      .single();

    if (error || !report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const classification = await aiService.classifyReport(report.extracted_text || '');

    res.json({ classification });
  } catch (error) {
    console.error('Classify report error:', error);
    res.status(500).json({ error: 'Failed to classify report' });
  }
};

const getSmartAlerts = async (req, res) => {
  try {
    const { patient_id } = req.params;

    const { data: patient, error: patientError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patient_id)
      .single();

    if (patientError || !patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const { data: reports } = await supabase
      .from('reports')
      .select('*, patients(name, age)')
      .eq('patient_id', patient_id)
      .order('created_at', { ascending: false })
      .limit(10);

    const alert = await aiService.generateSmartAlert(patient, reports);

    res.json({ alert });
  } catch (error) {
    console.error('Smart alerts error:', error);
    res.status(500).json({ error: 'Failed to get smart alerts' });
  }
};

router.post('/process-report', authenticate, authorize('admin', 'doctor', 'lab_technician'), processReport);
router.get('/summary/:patient_id', authenticate, getSummary);
router.get('/risk-analysis/:patient_id', authenticate, authorize('admin', 'doctor'), getRiskAnalysis);
router.post('/classify', authenticate, authorize('admin', 'doctor', 'lab_technician'), classifyReport);
router.get('/alerts/:patient_id', authenticate, getSmartAlerts);

module.exports = router;