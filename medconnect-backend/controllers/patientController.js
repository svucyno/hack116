const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');

const createPatient = async (req, res) => {
  try {
    const { name, age, gender, phone, address, emergency_contact, blood_type, allergies, medical_conditions } = req.body;

    if (!name || !age || !gender) {
      return res.status(400).json({ error: 'Name, age, and gender are required' });
    }

    const patientId = uuidv4();

    const fhirPatient = {
      resourceType: 'Patient',
      id: patientId,
      identifier: [{ system: 'medconnect', value: patientId }],
      name: [{ given: [name], family: '' }],
      gender: gender,
      birthDate: new Date().getFullYear() - age,
      telecom: phone ? [{ system: 'phone', value: phone }] : [],
      address: address ? [{ text: address }] : [],
      contact: emergency_contact ? [{ name: { text: emergency_contact.name }, telecom: [{ system: 'phone', value: emergency_contact.phone }] }] : []
    };

    const { data, error } = await supabase
      .from('patients')
      .insert({
        id: patientId,
        user_id: req.user.id,
        name,
        age,
        gender,
        phone: phone || null,
        address: address || null,
        emergency_contact: emergency_contact ? JSON.stringify(emergency_contact) : null,
        blood_type: blood_type || null,
        allergies: allergies || null,
        medical_conditions: medical_conditions || null,
        fhir_json: fhirPatient
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Patient created successfully', patient: data });
  } catch (error) {
    console.error('Create patient error:', error);
    res.status(500).json({ error: 'Failed to create patient' });
  }
};

const getPatients = async (req, res) => {
  try {
    let query = supabase.from('patients').select('*').order('created_at', { ascending: false });

    if (req.userRole === 'doctor') {
      query = query.eq('assigned_doctor', req.user.id);
    } else if (req.userRole === 'patient') {
      query = query.eq('user_id', req.user.id);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ patients: data });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Failed to get patients' });
  }
};

const getPatient = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    if (req.userRole === 'patient' && data.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ patient: data });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ error: 'Failed to get patient' });
  }
};

const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, age, gender, phone, address, emergency_contact, blood_type, allergies, medical_conditions } = req.body;

    const { data: existing, error: existingError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();

    if (existingError || !existing) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    if (req.userRole !== 'admin' && existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const fhirPatient = {
      ...existing.fhir_json,
      name: name ? [{ given: [name], family: '' }] : existing.fhir_json.name,
      gender: gender || existing.fhir_json.gender,
      birthDate: age ? new Date().getFullYear() - age : existing.fhir_json.birthDate,
      telecom: phone ? [{ system: 'phone', value: phone }] : existing.fhir_json.telecom,
      address: address ? [{ text: address }] : existing.fhir_json.address
    };

    const { data, error } = await supabase
      .from('patients')
      .update({
        name: name || existing.name,
        age: age || existing.age,
        gender: gender || existing.gender,
        phone: phone !== undefined ? phone : existing.phone,
        address: address !== undefined ? address : existing.address,
        emergency_contact: emergency_contact ? JSON.stringify(emergency_contact) : existing.emergency_contact,
        blood_type: blood_type !== undefined ? blood_type : existing.blood_type,
        allergies: allergies !== undefined ? allergies : existing.allergies,
        medical_conditions: medical_conditions !== undefined ? medical_conditions : existing.medical_conditions,
        fhir_json: fhirPatient
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Patient updated successfully', patient: data });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({ error: 'Failed to update patient' });
  }
};

const deletePatient = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: existing, error: existingError } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single();

    if (existingError || !existing) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    if (req.userRole !== 'admin' && existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await supabase.from('patients').delete().eq('id', id);

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({ error: 'Failed to delete patient' });
  }
};

const searchPatients = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .or(`name.ilike.%${q}%,medical_conditions.ilike.%${q}%,blood_type.ilike.%${q}%`)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ patients: data });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({ error: 'Failed to search patients' });
  }
};

module.exports = {
  createPatient,
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
  searchPatients
};