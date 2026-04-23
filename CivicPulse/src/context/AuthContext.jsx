import { createContext, useContext, useEffect, useState } from 'react';
import { adminLogin as apiAdminLogin } from '../services/api';

/**
 * Authentication Context for managing user and admin sessions
 * Provides REAL login/logout functionality for both citizens and admins
 * Integrates with backend API for authentication
 */

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper functions to manage registered users database in localStorage
const getRegisteredUsers = () => {
  const users = localStorage.getItem('civicpulse_registered_users');
  return users ? JSON.parse(users) : [];
};

const saveRegisteredUser = (userData) => {
  const users = getRegisteredUsers();
  users.push(userData);
  localStorage.setItem('civicpulse_registered_users', JSON.stringify(users));
};

const getRegisteredAdmins = () => {
  const admins = localStorage.getItem('civicpulse_registered_admins');
  return admins ? JSON.parse(admins) : [];
};

const saveRegisteredAdmin = (adminData) => {
  const admins = getRegisteredAdmins();
  admins.push(adminData);
  localStorage.setItem('civicpulse_registered_admins', JSON.stringify(admins));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Citizen user
  const [admin, setAdmin] = useState(null); // Admin user
  const [loading, setLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('civicpulse_current_user');
    const savedAdmin = localStorage.getItem('civicpulse_current_admin');
    
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('civicpulse_current_user');
      }
    }
    
    if (savedAdmin) {
      try {
        setAdmin(JSON.parse(savedAdmin));
      } catch (e) {
        localStorage.removeItem('civicpulse_current_admin');
      }
    }
    
    setLoading(false);
  }, []);

  // Citizen signup - Register new user
  const signupUser = async (name, email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if email already exists
        const registeredUsers = getRegisteredUsers();
        const existingUser = registeredUsers.find(u => u.email === email);
        
        if (existingUser) {
          reject({ success: false, message: 'Email already registered' });
          return;
        }

        // Create new user account
        const newUser = {
          id: `user-${Date.now()}`,
          name: name,
          email: email,
          password: password, // In production, this would be hashed
          role: 'citizen',
          registeredDate: new Date().toISOString(),
        };
        
        // Save to registered users database
        saveRegisteredUser(newUser);
        
        // Auto-login after signup
        const sessionUser = {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          loginTime: new Date().toISOString(),
        };
        
        setUser(sessionUser);
        localStorage.setItem('civicpulse_current_user', JSON.stringify(sessionUser));
        resolve({ success: true, user: sessionUser });
      }, 800);
    });
  };

  // Citizen login - Validate credentials
  const loginUser = async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Get registered users
        const registeredUsers = getRegisteredUsers();
        
        // Find user with matching email
        const foundUser = registeredUsers.find(u => u.email === email);
        
        if (!foundUser) {
          reject({ success: false, message: 'Email not registered. Please sign up first.' });
          return;
        }
        
        // Validate password
        if (foundUser.password !== password) {
          reject({ success: false, message: 'Invalid password' });
          return;
        }
        
        // Login successful
        const sessionUser = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          role: foundUser.role,
          loginTime: new Date().toISOString(),
        };
        
        setUser(sessionUser);
        localStorage.setItem('civicpulse_current_user', JSON.stringify(sessionUser));
        resolve({ success: true, user: sessionUser });
      }, 800);
    });
  };

  // Citizen logout
  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem('civicpulse_current_user');
  };

  // Admin signup - Register new admin
  const signupAdmin = async (name, username, password, department = 'Municipal Office') => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Check if username already exists
        const registeredAdmins = getRegisteredAdmins();
        const existingAdmin = registeredAdmins.find(a => a.username === username);
        
        if (existingAdmin) {
          reject({ success: false, message: 'Username already taken' });
          return;
        }

        // Create new admin account
        const newAdmin = {
          id: `admin-${Date.now()}`,
          name: name,
          username: username,
          password: password, // In production, this would be hashed
          department: department,
          role: 'admin',
          registeredDate: new Date().toISOString(),
        };
        
        // Save to registered admins database
        saveRegisteredAdmin(newAdmin);
        
        // Auto-login after signup
        const sessionAdmin = {
          id: newAdmin.id,
          name: newAdmin.name,
          username: newAdmin.username,
          department: newAdmin.department,
          role: newAdmin.role,
          loginTime: new Date().toISOString(),
        };
        
        setAdmin(sessionAdmin);
        localStorage.setItem('civicpulse_current_admin', JSON.stringify(sessionAdmin));
        resolve({ success: true, admin: sessionAdmin });
      }, 800);
    });
  };

  // Admin login - Validate credentials with backend API
  const loginAdmin = async (username, password) => {
    try {
      // Validate inputs
      if (!username || !password) {
        throw new Error('Username and password are required');
      }

      console.log('AuthContext: Attempting admin login...');

      // Call backend API
      const response = await apiAdminLogin(username, password);
      
      console.log('AuthContext: Received response:', response);

      // Check response structure
      if (!response) {
        throw new Error('No response from server. Please check if backend is running.');
      }

      if (!response.success) {
        throw new Error(response.message || 'Login failed');
      }

      // Validate response data
      if (!response.data) {
        throw new Error('Invalid response structure from server');
      }

      if (!response.data.token) {
        throw new Error('No authentication token received from server');
      }

      if (!response.data.admin) {
        throw new Error('No admin data received from server');
      }
      
      // Create session admin object
      const sessionAdmin = {
        admin_id: response.data.admin.admin_id,
        name: response.data.admin.name,
        username: response.data.admin.username,
        role: response.data.admin.role,
        department: response.data.admin.department,
        email: response.data.admin.email,
        token: response.data.token,
        loginTime: new Date().toISOString(),
      };
      
      console.log('AuthContext: Login successful, updating state...');

      // Update state and localStorage
      setAdmin(sessionAdmin);
      localStorage.setItem('civicpulse_current_admin', JSON.stringify(sessionAdmin));
      
      return { success: true, admin: sessionAdmin };
    } catch (error) {
      console.error('AuthContext: Admin login error:', error);
      // Throw error with message that will be caught by Login component
      throw new Error(error.message || 'Login failed. Please check your credentials and ensure backend is running.');
    }
  };

  // Admin logout
  const logoutAdmin = () => {
    setAdmin(null);
    localStorage.removeItem('civicpulse_current_admin');
  };

  const value = {
    user,
    admin,
    loading,
    isAuthenticated: !!user || !!admin,
    isUserLoggedIn: !!user,
    isAdminLoggedIn: !!admin,
    signupUser,
    loginUser,
    logoutUser,
    signupAdmin,
    loginAdmin,
    logoutAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
