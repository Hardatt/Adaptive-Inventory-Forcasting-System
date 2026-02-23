const variants = {
  success: 'bg-green-100 text-green-800',
  danger:  'bg-red-100 text-red-800',
  warning: 'bg-yellow-100 text-yellow-800',
  info:    'bg-blue-100 text-blue-800',
  gray:    'bg-gray-100 text-gray-700',
  purple:  'bg-purple-100 text-purple-800',
};

const Badge = ({ label, variant = 'gray', className = '' }) => (
  <span className={`badge ${variants[variant] || variants.gray} ${className}`}>
    {label}
  </span>
);

export const StatusBadge = ({ status }) => {
  const map = {
    PENDING:  { variant: 'warning', label: 'Pending' },
    RECEIVED: { variant: 'success', label: 'Received' },
    CANCELLED:{ variant: 'danger',  label: 'Cancelled' },
    ADMIN:    { variant: 'purple',  label: 'Admin' },
    USER:     { variant: 'info',    label: 'User' },
  };
  const { variant, label } = map[status] || { variant: 'gray', label: status };
  return <Badge label={label} variant={variant} />;
};

export default Badge;
