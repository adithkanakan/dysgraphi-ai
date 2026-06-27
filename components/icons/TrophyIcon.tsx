
import React from 'react';

export const TrophyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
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
    <path d="M6 9H4.5a2.5 2.5 0 010-5H6"></path>
    <path d="M18 9h1.5a2.5 2.5 0 000-5H18"></path>
    <path d="M4 22h16"></path>
    <path d="M10 14.66V22h4v-7.34"></path>
    <path d="M12 14.66L17.5 9H6.5L12 14.66z"></path>
  </svg>
);
