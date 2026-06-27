
import React from 'react';

export const LightbulbIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 18h6v-2.35c0-1.28.53-2.45 1.39-3.32l.39-.39A6.01 6.01 0 0012 2a6 6 0 00-5.78 4.94l.39.39c.86.87 1.39 2.04 1.39 3.32V18z"></path>
    <path d="M12 22v-2"></path>
    <path d="M8.5 16h7"></path>
  </svg>
);
