import styles from './Textarea.module.css';

/**
 * Textarea Component
 * Reusable textarea with label and error state support
 */
const Textarea = ({ 
  label, 
  placeholder, 
  value, 
  onChange, 
  error,
  required = false,
  disabled = false,
  rows = 4,
  name,
  id,
  maxLength,
  ...props 
}) => {
  const textareaId = id || name;

  return (
    <div className={styles.textareaWrapper}>
      {label && (
        <label htmlFor={textareaId} className={styles.label}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
        className={`${styles.textarea} ${error ? styles.error : ''}`}
        {...props}
      />
      <div className={styles.footer}>
        {error && <span className={styles.errorMessage}>{error}</span>}
        {maxLength && (
          <span className={styles.charCount}>
            {value?.length || 0} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
};

export default Textarea;
