import React, { useEffect } from 'react';

// Mushaf screens use quran.com's fonts (see `.quran-com-fonts` in styles/globals.css).
// The screen is wrapped in QuranComFonts; antd modals, drawers, tooltips and dropdowns
// render outside it (in body), so while a Mushaf screen is open the <html> class below
// lets those popups use the same fonts. A counter keeps it on while any is open.
const HTML_CLASS = 'qc-fonts-active';
let openScreens = 0;

export const useQuranComFonts = () => {
  useEffect(() => {
    openScreens += 1;
    document.documentElement.classList.add(HTML_CLASS);
    return () => {
      openScreens -= 1;
      if (!openScreens) document.documentElement.classList.remove(HTML_CLASS);
    };
  }, []);
};

function QuranComFonts({ children, className }: { children: React.ReactNode; className?: string }) {
  useQuranComFonts();
  return <div className={`quran-com-fonts ${className ?? ''}`}>{children}</div>;
}

QuranComFonts.defaultProps = {
  className: '',
};

export default QuranComFonts;
