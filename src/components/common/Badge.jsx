
export default function Badge({
  children,
  variant = 'green', // 'green' | 'coin' | 'blue' | 'danger' | 'gray' | 'purple'
  size = 'md',        // 'sm' | 'md'
  icon,
  className = '',
  style = {},
}) {
  const variants = {
    green: {
      backgroundColor: '#F3F5F2',
      color: '#256E2B',
      borderColor: '#CFE3CF',
    },
    coin: {
      backgroundColor: '#FFF2D2',
      color: '#8A5B00',
      borderColor: '#F3DEA9',
    },
    blue: {
      backgroundColor: '#EAF3FA',
      color: '#0369a1',
      borderColor: '#CBE1F0',
    },
    danger: {
      backgroundColor: '#fef2f2',
      color: '#A93226',
      borderColor: '#F3D3CE',
    },
    gray: {
      backgroundColor: '#EFF2EE',
      color: '#5C6B5F',
      borderColor: '#E4EAE3',
    },
    purple: {
      backgroundColor: '#faf5ff',
      color: '#7e22ce',
      borderColor: '#e9d5ff',
    },
  };

  const sizes = {
    sm: { padding: '2px 8px', fontSize: '0.75rem' },
    md: { padding: '4px 12px', fontSize: '0.825rem' },
  };

  const currentVariant = variants[variant] || variants.green;
  const currentSize = sizes[size] || sizes.md;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        borderRadius: '9999px',
        fontWeight: '600',
        border: '1px solid',
        lineHeight: 1.2,
        ...currentSize,
        ...currentVariant,
        ...style,
      }}
      className={`livora-badge ${className}`}
    >
      {icon && <span>{icon}</span>}
      {children}
    </span>
  );
}
