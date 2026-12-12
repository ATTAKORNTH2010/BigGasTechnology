import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'light', compact = false }) => {
  if (variant === 'light') {
    return (
      <div className="flex items-center gap-2.5 select-none">
        <img
          src="/biggas-logo.png"
          alt="บริษัท บิ๊กแก๊ส เทคโนโลยี จำกัด"
          className={compact ? 'h-8 w-auto object-contain' : 'h-10 sm:h-11 w-auto object-contain'}
        />
        {!compact && (
          <div className="hidden sm:flex flex-col border-l border-slate-200 pl-2.5">
            <span className="text-[11px] font-medium tracking-wide text-[#006D28] uppercase leading-tight">
              Service Hub
            </span>
            <span className="text-[11px] text-slate-500 leading-tight">
              ศูนย์บริการลูกค้า &amp; ภาคสนาม
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Crisp vector emblem matching BigGas official royal blue + green energy flame */}
      <svg
        viewBox="0 0 40 44"
        className={compact ? 'h-8 w-7 shrink-0' : 'h-9 w-8 shrink-0'}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M9 2C24 6 35 16 33 29C31 37 22 42 13 42C5 41 1 34 2 25C3 16 12 11 9 2Z"
          fill="#2B59C3"
        />
        <path
          d="M21 12C27 17 29 24 25 31C23 35 22 37 24 40C17 39 11 35 11 27C11 21 16 17 21 12Z"
          fill="#008A33"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className="font-numeric font-black tracking-tight text-white"
            style={{ fontSize: compact ? '1.15rem' : '1.35rem' }}
          >
            BiGGAS
          </span>
          <span className="rounded bg-[#FFC811] px-1.5 py-0.5 text-[10px] font-semibold text-[#16191D]">
            SERVICE
          </span>
        </div>
        {!compact && (
          <span className="mt-0.5 text-[10px] tracking-wider text-slate-300 uppercase">
            Technology Company Limited
          </span>
        )}
      </div>
    </div>
  );
};
