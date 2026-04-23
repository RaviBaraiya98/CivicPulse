import { generateToken } from '../middleware/authMiddleware.js';
import Admin from '../models/Admin.js';

/**
 * @route   POST /api/admin/login
 * @desc    Admin login
 * @access  Public
 */
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide username and password'
      });
    }

    // Find admin and include password field
    const admin = await Admin.findOne({ username }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if admin is active
    if (!admin.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive. Please contact administrator.'
      });
    }

    // Verify password
    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    await admin.updateLastLogin();

    // Generate token
    const token = generateToken(admin._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: {
          admin_id: admin.admin_id,
          name: admin.name,
          username: admin.username,
          role: admin.role,
          department: admin.department,
          email: admin.email
        }
      }
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/admin/signup
 * @desc    Register new admin (only by existing admin)
 * @access  Protected (Admin role)
 */
export const signup = async (req, res) => {
  try {
    const { name, username, password, role, department, email, phone } = req.body;

    // Validate required fields
    if (!name || !username || !password || !department) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, username, password, department'
      });
    }

    // Check if username already exists
    const existingAdmin = await Admin.findOne({ username });
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Username already exists'
      });
    }

    // Generate admin ID
    const count = await Admin.countDocuments();
    const admin_id = `ADMIN-${String(count + 1).padStart(5, '0')}`;

    // Create new admin
    const newAdmin = await Admin.create({
      admin_id,
      name,
      username,
      password,
      role: role || 'operator',
      department,
      email: email || null,
      phone: phone || null
    });

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      data: {
        admin_id: newAdmin.admin_id,
        name: newAdmin.name,
        username: newAdmin.username,
        role: newAdmin.role,
        department: newAdmin.department
      }
    });
  } catch (error) {
    console.error('Error in signup:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin account',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/admin/profile
 * @desc    Get current admin profile
 * @access  Protected
 */
export const getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        admin_id: admin.admin_id,
        name: admin.name,
        username: admin.username,
        role: admin.role,
        department: admin.department,
        email: admin.email,
        phone: admin.phone,
        last_login: admin.last_login,
        createdAt: admin.createdAt
      }
    });
  } catch (error) {
    console.error('Error in getProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/admin/profile
 * @desc    Update admin profile
 * @access  Protected
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const admin = await Admin.findById(req.admin._id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    // Update fields
    if (name) admin.name = name;
    if (email) admin.email = email;
    if (phone) admin.phone = phone;

    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        name: admin.name,
        email: admin.email,
        phone: admin.phone
      }
    });
  } catch (error) {
    console.error('Error in updateProfile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/admin/change-password
 * @desc    Change admin password
 * @access  Protected
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide current password and new password'
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    // Verify current password
    const isPasswordValid = await admin.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    admin.password = newPassword;
    await admin.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Error in changePassword:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
};
