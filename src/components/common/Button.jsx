
export default function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'coin' | 'danger' | 'ghost' | 'outline'
  size = 'md',         // 'sm' | 'md' | 'lg'
  onClick,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  leftIcon,
  rightIcon,
  style = {},
  ...props
}) {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontWeight: '600',
    borderRadius: '12px',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.65 : 1,
    border: '1px solid transparent',
    textDecoration: 'none',
    boxShadow: 'none',
  };

  const sizes = {
    sm: { padding: '6px 14px', fontSize: '0.85rem' },
    md: { padding: '10px 20px', fontSize: '0.95rem' },
    lg: { padding: '14px 28px', fontSize: '1.05rem', borderRadius: '14px' },
  };

  const variants = {
    primary: {
      backgroundColor: '#2E7D32',
      color: '#ffffff',
      boxShadow: '0 2px 4px rgba(46, 125, 50, 0.2)',
    },
    secondary: {
      backgroundColor: '#F3F5F2',
      color: '#256E2B',
      borderColor: '#CFE3CF',
    },
    coin: {
      backgroundColor: '#F9A825',
      color: '#ffffff',
      boxShadow: '0 2px 4px rgba(249, 168, 37, 0.25)',
    },
    danger: {
      backgroundColor: '#C0392B',
      color: '#ffffff',
      boxShadow: '0 2px 4px rgba(192, 57, 43, 0.2)',
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#2E7D32',
      borderColor: '#2E7D32',
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#5C6B5F',
    },
    white: {
      backgroundColor: '#ffffff',
      color: '#2E7D32',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    },
  };

  const currentVariant = variants[variant] || variants.primary;
  const currentSize = sizes[size] || sizes.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        ...baseStyles,
        ...currentSize,
        ...currentVariant,
        ...style,
      }}
      className={`livora-btn ${className}`}
      {...props}
    >
      {loading ? (
        <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid currentColor', borderRightColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
      ) : (
        leftIcon && <span>{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && <span>{rightIcon}</span>}
    </button>
  );
}
