import React from 'react';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div>
        <svg
          className="waves"
          xmlns="http://www.w3.org/2000/svg"
          xmlnsXlink="http://www.w3.org/1999/xlink"
          viewBox="0 24 150 28"
          preserveAspectRatio="none"
          shapeRendering="auto"
        >
          <defs>
            <path
              id="gentle-wave"
              d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
            />
          </defs>
          <g className="parallax">
            <use xlinkHref="#gentle-wave" x="48" y="0" fill="rgba(31, 41, 55,0.7)" />
            <use xlinkHref="#gentle-wave" x="48" y="3" fill="rgba(31, 41, 55,0.5)" />
            <use xlinkHref="#gentle-wave" x="48" y="5" fill="rgba(31, 41, 55,0.3)" />
            <use xlinkHref="#gentle-wave" x="48" y="7" fill="#1f2937" />
          </g>
        </svg>
      </div>
      <div className="container text-center">
        <p>&copy; 2026 Andrew Yashua. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;