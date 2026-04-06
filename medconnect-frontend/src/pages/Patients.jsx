import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { patientService } from '../services/api';
import { Users, Search, Plus, Filter, ChevronRight } from 'lucide-react';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'male',
    phone: '',
    address: '',
    blood_type: '',
    allergies: '',
    medical_conditions: ''
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async (search = '') => {
    try {
      const response = search 
        ? await patientService.search(search)
        : await patientService.getAll();
      setPatients(response.data.patients || []);
    } catch (error) {
      console.error('Failed to load patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    loadPatients(searchQuery);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await patientService.create(formData);
      setShowModal(false);
      setFormData({
        name: '',
        age: '',
        gender: 'male',
        phone: '',
        address: '',
        blood_type: '',
        allergies: '',
        medical_conditions: ''
      });
      loadPatients();
    } catch (error) {
      alert('Failed to create patient');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-500">Manage patient records</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 mt-4 md:mt-0">
          <Plus size={20} />
          Add Patient
        </button>
      </div>

      <div className="card mb-6">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patients by name, condition..."
              className="input-field pl-10"
            />
          </div>
          <button type="submit" className="btn-secondary">Search</button>
        </form>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Name</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Age</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Gender</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Blood Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Medical Conditions</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length > 0 ? (
                patients.map((patient) => (
                  <tr key={patient.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary-600" />
                        </div>
                        <span className="font-medium">{patient.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">{patient.age}</td>
                    <td className="py-3 px-4 capitalize">{patient.gender}</td>
                    <td className="py-3 px-4">{patient.blood_type || '-'}</td>
                    <td className="py-3 px-4">{patient.medical_conditions || '-'}</td>
                    <td className="py-3 px-4">
                      <Link to={`/patients/${patient.id}`} className="text-primary-600 hover:underline flex items-center gap-1">
                        View <ChevronRight size={16} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">No patients found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Add New Patient</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" required />
                </div>
                <div>
                  <label className="label">Age *</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Gender *</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="input-field">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Blood Type</label>
                  <select name="blood_type" value={formData.blood_type} onChange={handleChange} className="input-field">
                    <option value="">Select</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="label">Address</label>
                <textarea name="address" value={formData.address} onChange={handleChange} className="input-field" rows="2" />
              </div>
              <div>
                <label className="label">Allergies</label>
                <input type="text" name="allergies" value={formData.allergies} onChange={handleChange} className="input-field" placeholder="e.g., Penicillin, Pollen" />
              </div>
              <div>
                <label className="label">Medical Conditions</label>
                <input type="text" name="medical_conditions" value={formData.medical_conditions} onChange={handleChange} className="input-field" placeholder="e.g., Diabetes, Hypertension" />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Create Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;