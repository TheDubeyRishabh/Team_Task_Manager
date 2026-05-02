const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorized. No token.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
};

const adminOrProjectMember = (ProjectModel) => async (req, res, next) => {
  if (req.user.role === 'admin') return next();
  const projectId = req.params.projectId || req.body.project;
  const project = await ProjectModel.findById(projectId);
  if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
  const isMember = project.members.some((m) => m.toString() === req.user._id.toString());
  if (!isMember) return res.status(403).json({ success: false, message: 'Not a project member.' });
  req.project = project;
  next();
};

module.exports = { protect, adminOnly, adminOrProjectMember };
