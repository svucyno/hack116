const supabase = require('../config/supabase');

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.userRole;

    let stats = {};
    let recentItems = [];

    if (role === 'admin') {
      const { count: userCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      const { count: patientCount } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true });

      const { count: reportCount } = await supabase
        .from('reports')
        .select('*', { count: 'exact', head: true });

      stats = {
        totalUsers: userCount || 0,
        totalPatients: patientCount || 0,
        totalReports: reportCount || 0,
        activeDoctors: 0
      };

      const { data: recentPatients } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
      recentItems = recentPatients || [];

    } else if (role === 'doctor') {
      const { count: patientCount } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_doctor', userId);

      const { count: reportCount } = await supabase
        .from('reports')
        .select('*', { count: 'exact', head: true });

      const { data: doctorPatients } = await supabase
        .from('patients')
        .select('id, name, age, gender, created_at')
        .order('created_at', { ascending: false })
        .limit(10);

      stats = {
        assignedPatients: patientCount || 0,
        totalReports: reportCount || 0,
        pendingReviews: 0
      };
      recentItems = doctorPatients || [];

    } else if (role === 'patient') {
      const { data: patient } = await supabase
        .from('patients')
        .select('id, name')
        .eq('user_id', userId)
        .single();

      if (patient) {
        const { count: reportCount } = await supabase
          .from('reports')
          .select('*', { count: 'exact', head: true })
          .eq('patient_id', patient.id);

        const { data: recentReports } = await supabase
          .from('reports')
          .select('*')
          .eq('patient_id', patient.id)
          .order('created_at', { ascending: false })
          .limit(5);

        stats = {
          myReports: reportCount || 0,
          patientName: patient.name
        };
        recentItems = recentReports || [];
      }

    } else if (role === 'lab_technician') {
      const { count: uploadCount } = await supabase
        .from('reports')
        .select('*', { count: 'exact', head: true })
        .eq('uploaded_by', userId);

      const { data: recentUploads } = await supabase
        .from('reports')
        .select('*, patients(name)')
        .eq('uploaded_by', userId)
        .order('created_at', { ascending: false })
        .limit(5);

      stats = {
        reportsUploaded: uploadCount || 0
      };
      recentItems = recentUploads || [];
    }

    res.json({ stats, recentItems, role });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
};

module.exports = { getDashboard };