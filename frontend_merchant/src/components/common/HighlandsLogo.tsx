import React from 'react';

export const HighlandsLogo: React.FC<{ size?: number; className?: string }> = ({ size = 48, className = '' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-xl overflow-hidden shadow-md flex items-center justify-center bg-[#b91c1c] shrink-0 border border-red-700/50 ${className}`}
    >
      {/* Highlands red rounded square badge with white double oval emblem */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full p-1.5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="100" height="100" rx="18" fill="#a81a1a" />
        <ellipse cx="50" cy="50" rx="42" ry="34" stroke="white" strokeWidth="2.5" />
        <ellipse cx="50" cy="50" rx="38" ry="30" stroke="white" strokeWidth="1.5" strokeDasharray="3 2" />
        <path
          d="M32 38L32 62M32 50L45 50M45 38L45 62"
          stroke="white"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M55 38L55 62L68 62"
          stroke="white"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const LuvioLogo: React.FC<{ className?: string; subtitle?: boolean }> = ({ className = '', subtitle = true }) => {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="w-8 h-8 rounded-full bg-[#1e40af] text-white flex items-center justify-center font-extrabold text-lg shadow-sm tracking-tight shrink-0">
        L
      </div>
      <div className="flex flex-col">
        <span className="font-extrabold text-xl leading-none tracking-tight text-[#1e3a8a]">
          Luvio
        </span>
        {subtitle && (
          <span className="text-[9px] font-semibold text-slate-500 tracking-wider uppercase mt-0.5">
            HOÀN TIỀN MUA SẮM
          </span>
        )}
      </div>
    </div>
  );
};
