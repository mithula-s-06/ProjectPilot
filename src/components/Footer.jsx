import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-brand-border bg-brand-bg/60 py-6 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10 flex items-center justify-center">
        <span className="text-xs text-brand-text-muted text-center">
          © {currentYear} ProjectPilot. All rights reserved. Designed for excellence.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
