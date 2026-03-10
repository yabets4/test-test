import React from 'react';

const FalconIcon = ({ size = 24, color = "currentColor", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M21 5c-3.5 1-7 1-10 0-2.5-1-4.5-3-4.5-3s-.5 3-2.5 5c-1.5 1.5-4 2.5-4 2.5s3 1 4.5 2.5c2 2 2.5 5 2.5 5s2-2 4.5-3c3-1 6.5-1 10 0l-1-4.5L21 5z" />
    <path d="M11 11c.5-1 1.5-1.5 2.5-1.5s2 .5 2.5 1.5" />
  </svg>
);

export default FalconIcon;
