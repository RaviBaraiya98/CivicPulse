// CivicPulse Design System - Shadows
// Elevation system for depth and hierarchy

export const shadows = {
  // No shadow
  none: 'none',

  // Subtle shadows for cards and components
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  
  // Medium elevation - for dropdowns, popovers
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  
  // High elevation - for modals, dialogs
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',

  // Inner shadows
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',

  // Special: outline for focus states
  outline: '0 0 0 3px rgba(33, 150, 243, 0.5)',
};

// Semantic elevation levels
export const elevation = {
  // Flat - no elevation
  flat: shadows.none,

  // Raised - slightly elevated (cards)
  raised: shadows.base,

  // Floating - medium elevation (dropdowns)
  floating: shadows.lg,

  // Overlay - high elevation (modals, dialogs)
  overlay: shadows['2xl'],

  // Focus ring for accessibility
  focus: shadows.outline,
};

export default shadows;
