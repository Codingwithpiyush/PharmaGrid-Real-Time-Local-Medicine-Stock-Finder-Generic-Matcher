import React from 'react';
import { PharmaGridLogo } from './PharmaGridLogo';

interface FooterProps {
  onLinkClick?: (linkId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onLinkClick }) => {
  const handleNav = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (onLinkClick) {
      onLinkClick(id);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="pg-footer">
      <div className="pg-footer-inner">
        <div className="pg-footer-top">
          <div className="pg-brand-link" style={{ cursor: 'pointer' }} onClick={(e) => handleNav('home', e)}>
            <PharmaGridLogo size={36} />
            <div style={{ fontSize: 10, color: '#64748b', letterSpacing: '0.04em', fontWeight: 600, marginLeft: 8 }}>
              INTELLIGENT HEALTHCARE LOGISTICS
            </div>
          </div>

          <ul className="pg-footer-links">
            <li>
              <a href="#about" className="pg-footer-link" onClick={(e) => handleNav('about', e)}>
                About PharmaGrid
              </a>
            </li>
            <li>
              <a href="#network" className="pg-footer-link" onClick={(e) => handleNav('network', e)}>
                Pharmacy Network
              </a>
            </li>
            <li>
              <a href="#safety" className="pg-footer-link" onClick={(e) => handleNav('safety', e)}>
                Safety & Compliance
              </a>
            </li>
            <li>
              <a href="#protocols" className="pg-footer-link" onClick={(e) => handleNav('protocols', e)}>
                Clinical Protocols
              </a>
            </li>
            <li>
              <a href="#support" className="pg-footer-link" onClick={(e) => handleNav('support', e)}>
                Support & Help
              </a>
            </li>
          </ul>
        </div>

        <div className="pg-footer-bottom">
          <div>
            © 2026 PharmaGrid Logistics Ltd. All rights reserved. Registered health exchange network.
          </div>
          <div className="pg-footer-legal">
            PharmaGrid is an inventory discovery platform connecting verified pharmacies and licensed healthcare providers. We do not manufacture or dispense prescription drugs directly.
          </div>
        </div>
      </div>
    </footer>
  );
};
