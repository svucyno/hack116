const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const uploadReport = async (req, res) => {
  try {
    const { patient_id, report_type, notes } = req.body;
    const file = req.file;

    if (!patient_id || !report_type) {
      return res.status(400).json({ error: 'Patient ID and report type are required' });
    }

    const patientExists = await supabase
      .from('patients')
      .select('id')
      .eq('id', patient_id)
      .single();

    if (!patientExists.data) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    let fileUrl = null;
    let extractedText = null;

    if (file) {
      const fileName = `${uuidv4()}${path.extname(file.originalname)}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('reports')
        .upload(fileName, file.buffer, {
          contentType: file.mimetype
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        return res.status(500).json({ error: 'Failed to upload file' });
      }

      const { data: urlData } = supabase.storage
        .from('reports')
        .getPublicUrl(fileName);

      fileUrl = urlData.publicUrl;
    }

    const reportId = uuidv4();

    const { data, error } = await supabase
      .from('reports')
      .insert({
        id: reportId,
        patient_id,
        uploaded_by: req.user.id,
        file_url: fileUrl,
        report_type,
        notes: notes || null,
        extracted_text: extractedText,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Report uploaded successfully', report: data });
  } catch (error) {
    console.error('Upload report error:', error);
    res.status(500).json({ error: 'Failed to upload report' });
  }
};

const getReports = async (req, res) => {
  try {
    const { patientId } = req.params;

    let query = supabase
      .from('reports')
      .select(`
        *,
        patients (name, age, gender),
        uploader:users!reports_uploaded_by_fkey (name, email)
      `)
      .order('created_at', { ascending: false });

    if (patientId) {
      query = query.eq('patient_id', patientId);
    }

    if (req.userRole === 'patient') {
      const patientData = await supabase
        .from('patients')
        .select('id')
        .eq('user_id', req.user.id)
        .single();
      
      if (patientData.data) {
        query = query.eq('patient_id', patientData.data.id);
      }
    }

    const { data, error } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ reports: data });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Failed to get reports' });
  }
};

const getReport = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('reports')
      .select(`
        *,
        patients (*),
        uploader:users!reports_uploaded_by_fkey (name, email)
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json({ report: data });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to get report' });
  }
};

const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: existing, error: existingError } = await supabase
      .from('reports')
      .select('*')
      .eq('id', id)
      .single();

    if (existingError || !existing) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (req.userRole !== 'admin' && existing.uploaded_by !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await supabase.from('reports').delete().eq('id', id);

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({ error: 'Failed to delete report' });
  }
};

const getReportTypes = async (req, res) => {
  const types = [
    'blood_test',
    'urine_test',
    'xray',
    'mri',
    'ct_scan',
    'ultrasound',
    'ecg',
    'biopsy',
    'other'
  ];
  res.json({ types });
};

module.exports = {
  uploadReport,
  getReports,
  getReport,
  deleteReport,
  getReportTypes
};