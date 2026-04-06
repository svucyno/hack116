const supabase = require('../config/supabase');

const authorize = (...roles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const { data: userData, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', req.user.id)
        .single();

      if (error || !userData) {
        return res.status(403).json({ error: 'User role not found' });
      }

      if (!roles.includes(userData.role)) {
        return res.status(403).json({ 
          error: 'Insufficient permissions',
          required: roles,
          current: userData.role 
        });
      }

      req.userRole = userData.role;
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ error: 'Authorization failed' });
    }
  };
};

module.exports = authorize;