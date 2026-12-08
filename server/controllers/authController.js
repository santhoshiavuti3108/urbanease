const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, flatNumber: user.flatNumber },
    process.env.JWT_SECRET || 'urbanease_super_secret_jwt_key_dev_2026',
    { expiresIn: '7d' }
  );
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  flatNumber: user.flatNumber,
  block: user.block,
  role: user.role,
  status: user.status,
  residentType: user.residentType,
  createdAt: user.createdAt,
});

// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, flatNumber, block, residentType } = req.body;

    if (!name || !email || !password || !phone || !flatNumber || !block) {
      return res.status(400).json({ message: 'Please fill in all required registration fields.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone.trim(),
      flatNumber: flatNumber.trim().toUpperCase(),
      block: block.trim().toUpperCase(),
      role: 'resident',
      status: 'pending',
      residentType: residentType === 'Tenant' ? 'Tenant' : 'Owner',
    });

    return res.status(201).json({
      message:
        'Registration submitted successfully! Your account is pending approval by the Greenwood Residency Admin.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Registration failed.' });
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        message:
          'Your account is currently pending Admin approval. You will be able to log in once approved.',
        accountStatus: 'pending',
      });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        message:
          'Your registration request was declined by the Society Admin. Please contact the management office.',
        accountStatus: 'rejected',
      });
    }

    return res.json({
      token: generateToken(user),
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed.' });
  }
};

// GET /api/auth/me
const getCurrentUser = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};

// PUT /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone, residentType } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name && name.trim()) user.name = name.trim();
    if (phone && phone.trim()) user.phone = phone.trim();
    if (residentType && ['Owner', 'Tenant'].includes(residentType)) {
      user.residentType = residentType;
    }

    await user.save();
    return res.json({
      message: 'Profile updated successfully.',
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update profile.' });
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    return res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update password.' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
};
