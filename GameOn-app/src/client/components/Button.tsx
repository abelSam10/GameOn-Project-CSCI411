import { ButtonHTMLAttributes, ReactNode, useMemo, useState } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const variantBase: Record<Variant, React.CSSProperties> = {
  primary: {
    background: '#2563eb',
    color: '#ffffff',
    border: '1px solid #2563eb',
  },
  secondary: {
    background: '#f3f4f6',
    color: '#111827',
    border: '1px solid #d1d5db',
  },
  ghost: {
    background: 'transparent',
    color: '#2563eb',
    border: '1px solid transparent',
  },
};

const hoverStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: '#1d4ed8',
    borderColor: '#1d4ed8',
    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
  },
  secondary: {
    background: '#e5e7eb',
    borderColor: '#9ca3af',
  },
  ghost: {
    background: '#eff6ff',
  },
};

const activeStyles: React.CSSProperties = {
  transform: 'translateY(1px)',
  opacity: 0.95,
};

export default function Button({
  variant = 'primary',
  type = 'button',
  disabled,
  style,
  children,
  ...props
}: ButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);

  const finalStyle = useMemo(() => {
    return {
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'all 140ms ease',
      borderRadius: 8,
      padding: '0.72rem 1rem',
      fontWeight: 600,
      fontSize: '1rem',
      letterSpacing: 0.2,
      outline: 'none',
      ...variantBase[variant],
      ...(hovered && !disabled ? hoverStyles[variant] : {}),
      ...(active && !disabled ? activeStyles : {}),
      opacity: disabled ? 0.6 : 1,
      ...style,
    } as React.CSSProperties;
  }, [active, disabled, hovered, style, variant]);

  return (
    <button
      type={type}
      disabled={disabled}
      style={finalStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setActive(false);
      }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      {...props}
    >
      {children}
    </button>
  );
}
