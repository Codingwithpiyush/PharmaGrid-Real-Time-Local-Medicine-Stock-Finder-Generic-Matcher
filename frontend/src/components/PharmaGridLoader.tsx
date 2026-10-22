import React from 'react';
import pharmagridLogoImg from '../assets/pharmagrid-logo.png';

interface PharmaGridLoaderProps {
  message?: string;
  subtext?: string;
  fullScreen?: boolean;
}

export const PharmaGridLoader: React.FC<PharmaGridLoaderProps> = ({
  message = 'Synchronizing Clinical Telemetry...',
  subtext = 'Connecting to Indiranagar dispensary network & CDSCO validation matrix',
  fullScreen = true,
}) => {
  const content = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '36px 32px',
        background: '#ffffff',
        borderRadius: 24,
        boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.05)',
        maxWidth: 420,
        width: '90%',
        margin: '0 auto',
      }}
    >
      {/* Pulsing Emblem & Radar Rings Frame */}
      <div
        style={{
          position: 'relative',
          width: 120,
          height: 120,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        {/* Animated outer radar ring */}
        <div
          style={{
            position: 'absolute',
            inset: -4,
            borderRadius: '50%',
            border: '2px solid rgba(5, 150, 105, 0.22)',
            animation: 'pgRadarPulse 2.4s cubic-bezier(0.24, 0, 0.38, 1) infinite',
          }}
        />
        {/* Secondary wave ring */}
        <div
          style={{
            position: 'absolute',
            inset: 6,
            borderRadius: '50%',
            border: '1.5px dashed rgba(2, 132, 199, 0.35)',
            animation: 'pgSpin 10s linear infinite',
          }}
        />
        {/* Soft emerald ambient glow circle */}
        <div
          style={{
            position: 'absolute',
            inset: 16,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(5, 150, 105, 0.08) 0%, rgba(2, 132, 199, 0.03) 70%, transparent 100%)',
          }}
        />

        {/* User's Authentic PharmaGrid Logo properly fitted */}
        <img
          src={pharmagridLogoImg}
          alt="PharmaGrid"
          style={{
            height: 48,
            width: 'auto',
            maxWidth: 88,
            objectFit: 'contain',
            mixBlendMode: 'multiply',
            filter: 'drop-shadow(0 4px 12px rgba(5, 107, 70, 0.18))',
            position: 'relative',
            zIndex: 2,
            animation: 'pgLogoFloat 2.6s ease-in-out infinite alternate',
          }}
        />
      </div>

      <div
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: '#0e1e38',
          marginBottom: 6,
          letterSpacing: '-0.02em',
        }}
      >
        {message}
      </div>

      <div
        style={{
          fontSize: 13,
          color: '#64748b',
          maxWidth: 320,
          lineHeight: 1.5,
          fontWeight: 500,
        }}
      >
        {subtext}
      </div>

      {/* Progress dots bar */}
      <div style={{ display: 'flex', gap: 6, marginTop: 18 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#056b46',
            animation: 'pgDot 1.4s infinite ease-in-out both',
            animationDelay: '0s',
          }}
        />
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#0284c7',
            animation: 'pgDot 1.4s infinite ease-in-out both',
            animationDelay: '0.2s',
          }}
        />
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#056b46',
            animation: 'pgDot 1.4s infinite ease-in-out both',
            animationDelay: '0.4s',
          }}
        />
      </div>

      <style>{`
        @keyframes pgRadarPulse {
          0% { transform: scale(0.8); opacity: 0.85; }
          60% { transform: scale(1.3); opacity: 0; }
          100% { transform: scale(0.8); opacity: 0; }
        }
        @keyframes pgSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pgLogoFloat {
          0% { transform: translateY(0px) scale(1); }
          100% { transform: translateY(-4px) scale(1.02); }
        }
        @keyframes pgDot {
          0%, 80%, 100% { transform: scale(0.4); opacity: 0.3; }
          40% { transform: scale(1.1); opacity: 1; }
        }
      `}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.45)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        }}
      >
        {content}
      </div>
    );
  }

  return content;
};

export default PharmaGridLoader;
