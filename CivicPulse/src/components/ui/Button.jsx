import { Link } from 'react-router-dom';
import styles from './Button.module.css';

/**
 * Reusable Button component
 * Supports multiple variants and sizes for different use cases
 */
const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'medium', 
  fullWidth = false,
  to = null,
  href = null,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ...props 
}) => {
  const classNames = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    disabled && styles.disabled,
    className
  ].filter(Boolean).join(' ');

  // Render as Link for internal navigation
  if (to && !disabled) {
    return (
      <Link to={to} className={classNames} {...props}>
        {children}
      </Link>
    );
  }

  // Render as anchor for external links
  if (href && !disabled) {
    return (
      <a href={href} className={classNames} {...props}>
        {children}
      </a>
    );
  }

  // Render as button
  return (
    <button 
      type={type}
      className={classNames}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
