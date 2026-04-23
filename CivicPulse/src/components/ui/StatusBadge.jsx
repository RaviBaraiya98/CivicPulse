import { colors } from '../../design/colors';
import styles from './StatusBadge.module.css';

/**
 * Status Badge Component
 * Displays issue status with appropriate color coding
 * 
 * Color Scheme (Admin Requirements):
 * - Open/Pending → Red (#ef5350)
 * - In Progress → Orange (#ffa726)
 * - Resolved → Green (#66bb6a)
 * - Verified → Blue (#42a5f5)
 */
const StatusBadge = ({ status, size = 'medium' }) => {
  const getStatusDisplay = () => {
    const statusMap = {
      open: { label: 'Open', color: '#ef5350' },
      pending: { label: 'Pending', color: '#ef5350' },
      inProgress: { label: 'In Progress', color: '#ffa726' },
      resolved: { label: 'Resolved', color: '#66bb6a' },
      verified: { label: 'Verified', color: '#42a5f5' },
      rejected: { label: 'Rejected', color: '#c62828' },
    };

    return statusMap[status] || { label: status, color: colors.neutral[500] };
  };

  const statusInfo = getStatusDisplay();

  return (
    <span 
      className={`${styles.badge} ${styles[size]}`}
      style={{ 
        backgroundColor: `${statusInfo.color}20`,
        color: statusInfo.color,
        borderColor: statusInfo.color
      }}
    >
      {statusInfo.label}
    </span>
  );
};

export default StatusBadge;
