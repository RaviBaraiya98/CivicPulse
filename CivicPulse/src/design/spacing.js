// CivicPulse Design System - Spacing
// Consistent spacing scale for layouts and components

export const spacing = {
  // Base spacing unit: 4px
  0: '0',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
  36: '9rem',       // 144px
  40: '10rem',      // 160px
  48: '12rem',      // 192px
  56: '14rem',      // 224px
  64: '16rem',      // 256px
};

// Semantic spacing for common patterns
export const layout = {
  // Container widths
  containerSm: '640px',
  containerMd: '768px',
  containerLg: '1024px',
  containerXl: '1280px',
  container2xl: '1536px',

  // Section spacing
  sectionPaddingY: spacing[20],    // Vertical padding for page sections
  sectionPaddingYMobile: spacing[12], // Mobile section padding
  sectionGap: spacing[16],         // Gap between sections

  // Component spacing
  cardPadding: spacing[6],
  cardGap: spacing[4],
  
  // Header/Footer
  headerHeight: '72px',
  footerPadding: spacing[12],

  // Grid gaps
  gridGapSm: spacing[4],
  gridGapMd: spacing[6],
  gridGapLg: spacing[8],
};

// Border radius values
export const borderRadius = {
  none: '0',
  sm: '0.25rem',   // 4px
  base: '0.5rem',  // 8px
  md: '0.75rem',   // 12px
  lg: '1rem',      // 16px
  xl: '1.5rem',    // 24px
  '2xl': '2rem',   // 32px
  full: '9999px',  // Fully rounded
};

export default spacing;
