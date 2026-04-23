import styles from './Select.module.css';

/**
 * Select Component
 * Reusable dropdown select with label and error state support
 */
const Select = ({ 
  label, 
  options = [], 
  value, 
  onChange, 
  error,
  required = false,
  disabled = false,
  placeholder = 'Select an option',
  name,
  id,
  ...props 
}) => {
  const selectId = id || name;

  return (
    <div className={styles.selectWrapper}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`${styles.select} ${error ? styles.error : ''}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option 
            key={option.id || option.value} 
            value={option.id || option.value}
          >
            {option.name || option.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  );
};

export default Select;
