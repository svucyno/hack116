const supabase = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const register = async (req, res) => {
  try {
    const { email, password, role = 'patient', name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    console.log('Register attempt for:', email);

    const existingUser = await supabase
      .from('users')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    console.log('Existing user check:', existingUser);

    if (existingUser.data) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log('Password hashed:', hashedPassword.substring(0, 20) + '...');
    
    const userId = uuidv4();

    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email: email.toLowerCase(),
        password_hash: hashedPassword,
        role,
        name: name || email.split('@')[0]
      })
      .select()
      .single();

    console.log('Insert result:', { userData, userError });

    if (userError) {
      return res.status(400).json({ error: userError.message });
    }

    const token = Buffer.from(`${userId}:${Date.now()}`).toString('base64');

    res.status(201).json({
      message: 'User registered successfully',
      user: { ...userData, password_hash: undefined },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    console.log('Login attempt for:', email);

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email.toLowerCase())
      .single();

    console.log('User lookup result:', { hasData: !!userData, error: userError?.message });

    if (userError || !userData) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    console.log('User found, checking password...');
    console.log('Stored hash:', userData.password_hash);

    // Handle users without password hash (legacy or first-time)
    if (!userData.password_hash) {
      // Set password for first time
      const hashedPassword = await bcrypt.hash(password, 10);
      await supabase
        .from('users')
        .update({ password_hash: hashedPassword })
        .eq('id', userData.id);
      
      const token = Buffer.from(`${userData.id}:${Date.now()}`).toString('base64');
      res.json({
        message: 'Login successful (password set)',
        user: { ...userData, password_hash: undefined, role: userData.role },
        token
      });
      return;
    }

    const validPassword = await bcrypt.compare(password, userData.password_hash);
    console.log('Password valid:', validPassword);

    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = Buffer.from(`${userData.id}:${Date.now()}`).toString('base64');

    res.json({
      message: 'Login successful',
      user: { ...userData, password_hash: undefined },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

const getProfile = async (req, res) => {
  try {
    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !userData) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: { ...userData, password_hash: undefined } });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    const sanitized = data.map(u => ({ ...u, password_hash: undefined }));
    res.json({ users: sanitized });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to get users' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const validRoles = ['admin', 'doctor', 'patient', 'lab_technician'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const { data, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Role updated successfully', user: { ...data, password_hash: undefined } });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  getAllUsers,
  updateUserRole
};