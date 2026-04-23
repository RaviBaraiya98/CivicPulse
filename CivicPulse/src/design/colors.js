// CivicPulse Design System - Colors
// Professional GovTech color palette prioritizing accessibility and trust

export const colors = {
  // Primary brand colors - civic blue theme
  primary: {
    50: '#e3f2fd',
    100: '#bbdefb',
    200: '#90caf9',
    300: '#64b5f6',
    400: '#42a5f5',
    500: '#2196f3', // Main brand color
    600: '#1e88e5',
    700: '#1976d2',
    800: '#1565c0',
    900: '#0d47a1',
  },

  // Secondary colors - warm accents for calls to action
  secondary: {
    50: '#fff3e0',
    100: '#ffe0b2',
    200: '#ffcc80',
    300: '#ffb74d',
    400: '#ffa726',
    500: '#ff9800',
    600: '#fb8c00',
    700: '#f57c00',
    800: '#ef6c00',
    900: '#e65100',
  },

  // Status colors for issue management
  status: {
    pending: '#ffa726',    // Orange
    inProgress: '#42a5f5', // Blue
    resolved: '#66bb6a',   // Green
    rejected: '#ef5350',   // Red
  },

  // Severity levels for civic issues
  severity: {
    low: '#66bb6a',      // Green
    medium: '#ffa726',   // Orange
    high: '#ef5350',     // Red
    critical: '#c62828', // Dark red
  },

  // Neutral grays
  neutral: {
    white: '#ffffff',
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
    black: '#000000',
  },

  // Semantic colors
  success: '#66bb6a',
  warning: '#ffa726',
  error: '#ef5350',
  info: '#42a5f5',

  // UI specific
  background: {
    primary: '#ffffff',
    secondary: '#f5f5f5',
    tertiary: '#fafafa',
  },

  text: {
    primary: '#212121',
    secondary: '#616161',
    disabled: '#9e9e9e',
    inverse: '#ffffff',
  },

  border: {
    light: '#e0e0e0',
    medium: '#bdbdbd',
    dark: '#757575',
  },
};

export default colors;
