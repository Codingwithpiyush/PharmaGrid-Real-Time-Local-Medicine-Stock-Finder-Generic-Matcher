import React from 'react';
import pharmagridLogoImg from '../assets/pharmagrid-logo.png';

interface PharmaGridLogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
  onClick?: () => void;
}

export const PharmaGridLogo: React.FC<PharmaGridLogoProps> = ({
  size = 36,
  showText = true,
  className = '',
  onClick,
}) => {
  return (
    <div
      className={`pg-brand-logo-wrap ${className}`}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      <img
        src={pharmagridLogoImg}
        alt="PharmaGrid"
        loading="eager"
        style={{
          height: size,
          width: 'auto',
          maxWidth: Math.round(size * 1.85),
          objectFit: 'contain',
          mixBlendMode: 'multiply',
          flexShrink: 0,
          display: 'block',
          transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />

      {showText && (
        <span
          style={{
            fontSize: Math.max(19, Math.round(size * 0.58)),
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: '#0e1e38',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'baseline',
          }}
        >
          Pharma<span style={{ color: '#056b46', fontWeight: 800 }}>Grid</span>
        </span>
      )}
    </div>
  );
};

export default PharmaGridLogo;
