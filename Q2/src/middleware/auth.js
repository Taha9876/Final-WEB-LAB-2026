const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify JWT, attach { _id, role, email, status } to req.user.
 */
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }
    const token = header.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Account suspended. Contact administrator.' });
    }
    req.user = {
      _id: user._id,
      id: user._id.toString(),
      role: user.role,
      email: user.email,
      status: user.status,
      name: user.name
    };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restrict a route to specific roles.
 * Usage: authorize('admin'), authorize('librarian', 'admin')
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires role(s) [${roles.join(', ')}]`
      });
    }
    next();
  };
}

module.exports = { protect, authorize };
