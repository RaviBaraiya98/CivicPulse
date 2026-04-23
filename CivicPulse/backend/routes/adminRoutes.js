import express from 'express';
import {
    changePassword,
    getProfile,
    login,
    signup,
    updateProfile
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * Public routes
 */
// Admin login
router.post('/login', login);

/**
 * Protected routes
 */
// Get current admin profile
router.get('/profile', protect, getProfile);

// Update admin profile
router.put('/profile', protect, updateProfile);

// Change password
router.put('/change-password', protect, changePassword);

// Create new admin (admin role only)
router.post('/signup', protect, authorize('admin'), signup);

export default router;
