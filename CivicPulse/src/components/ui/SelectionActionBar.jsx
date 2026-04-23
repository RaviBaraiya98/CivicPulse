/**
 * Selection Action Bar - Bulk operations bar
 * Using INLINE STYLES to avoid any CSS conflicts
 */
const SelectionActionBar = ({ 
  selectedCount, 
  onAssignDepartment, 
  onChangeStatus, 
  onExport, 
  onDeselectAll 
}) => {
  if (selectedCount === 0) return null;

  // Inline styles to avoid CSS conflicts
  const barStyle = {
    position: 'fixed',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '16px 24px',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    zIndex: 99999,
  };

  const infoStyle = {
    color: 'white',
    fontWeight: 'bold',
    fontSize: '16px',
  };

  const btnStyle = {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    fontSize: '14px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    pointerEvents: 'auto',
  };

  const handleAssignClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.alert('✅ Assign button clicked!');
    if (onAssignDepartment) onAssignDepartment();
  };

  const handleStatusClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.alert('✅ Status button clicked!');
    if (onChangeStatus) onChangeStatus();
  };

  const handleExportClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const format = window.prompt('Enter format (csv or pdf):', 'csv');
    if (format && onExport) onExport(format);
  };

  const handleClearClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDeselectAll) onDeselectAll();
  };

  return (
    <div style={barStyle}>
      <span style={infoStyle}>
        {selectedCount} issue(s) selected
      </span>

      <button 
        type="button"
        style={{ ...btnStyle, background: '#4caf50', color: 'white' }}
        onClick={handleAssignClick}
        onMouseDown={handleAssignClick}
      >
        👥 Assign Dept
      </button>

      <button 
        type="button"
        style={{ ...btnStyle, background: '#2196f3', color: 'white' }}
        onClick={handleStatusClick}
        onMouseDown={handleStatusClick}
      >
        🔄 Status
      </button>

      <button 
        type="button"
        style={{ ...btnStyle, background: '#ff9800', color: 'white' }}
        onClick={handleExportClick}
        onMouseDown={handleExportClick}
      >
        📥 Export
      </button>

      <button 
        type="button"
        style={{ ...btnStyle, background: '#f44336', color: 'white' }}
        onClick={handleClearClick}
        onMouseDown={handleClearClick}
      >
        ✕ Clear
      </button>
    </div>
  );
};

export default SelectionActionBar;
