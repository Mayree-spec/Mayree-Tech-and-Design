import React from 'react';

export default function BrandLogo({ compact = false, darkText = false }) {
  const primaryText = darkText ? 'text-aubergine' : 'text-ivory';
  const subText = darkText ? 'text-aubergine/80' : 'text-gold';

  if (compact) {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <svg width="34" height="40" viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M8 72V32C8 18.7452 18.7452 8 32 8C45.2548 8 56 18.7452 56 32V72H8Z"
            stroke="#C8A96E"
            strokeWidth="3.2"
          />
          <path
            d="M21 47V26L32 37L43 26V47"
            stroke={darkText ? '#241729' : '#F5F2EB'}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="55" r="2.8" fill="#C8A96E" />
        </svg>
        <div className="flex flex-col">
          <span className={`font-serif text-lg tracking-[0.22em] font-semibold leading-none ${primaryText}`}>
            MAYREE
          </span>
          <span className={`text-[9px] tracking-[0.32em] font-medium mt-1 ${subText}`}>
            TECH & DESIGNS
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center select-none">
      <svg width="58" height="68" viewBox="0 0 64 76" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M8 72V32C8 18.7452 18.7452 8 32 8C45.2548 8 56 18.7452 56 32V72H8Z"
          stroke="#C8A96E"
          strokeWidth="2.8"
        />
        <path
          d="M21 47V26L32 37L43 26V47"
          stroke={darkText ? '#241729' : '#F5F2EB'}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="55" r="2.6" fill="#C8A96E" />
      </svg>

      <span className={`font-serif text-2xl sm:text-3xl tracking-[0.28em] font-medium mt-4 ${primaryText}`}>
        MAYREE
      </span>

      <div className="w-16 h-[1.5px] bg-gold my-2.5" />

      <span className={`text-[11px] tracking-[0.38em] font-medium ${subText}`}>
        TECH & DESIGNS
      </span>
    </div>
  );
}