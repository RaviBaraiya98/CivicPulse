import styles from './Card.module.css';

/**
 * Card component for displaying content in a contained, elevated surface
 * Used for issue cards, stat cards, feature cards, etc.
 */
const Card = ({ 
  children, 
  variant = 'default',
  padding = 'default',
  hoverable = false,
  clickable = false,
  onClick,
  className = '',
  ...props 
}) => {
  const classNames = [
    styles.card,
    styles[variant],
    styles[`padding-${padding}`],
    hoverable && styles.hoverable,
    clickable && styles.clickable,
    className
  ].filter(Boolean).join(' ');

  const Component = clickable || onClick ? 'button' : 'div';

  return (
    <Component 
      className={classNames}
      onClick={onClick}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
