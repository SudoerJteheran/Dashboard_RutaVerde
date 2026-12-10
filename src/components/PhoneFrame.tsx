import React from 'react';

interface PhoneFrameProps {
  stepNumber: 1 | 2 | 3;
  title: string;
  tag: 'Entrada' | 'Ranking' | 'Detalle';
  highlighted?: boolean;
  children: React.ReactNode;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  stepNumber,
  title,
  tag,
  highlighted = false,
  children,
}) => {
  return (
    <section
      aria-label={`Pantalla ${stepNumber}: ${title}`}
      className={`w-full max-w-[462px] rounded-[34px] border-[8px] border-[#202420] bg-white px-[18px] pb-[18px] pt-[16px] shadow-[0_10px_28px_rgba(22,36,24,0.09)] transition-shadow ${
        highlighted ? 'rv-highlight-ring ring-2 ring-[#1E4D2B]' : ''
      }`}
    >
      <header className="mb-[12px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-[9px] min-w-0">
          <span
            aria-hidden="true"
            className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#1E4D2B] text-[12px] font-bold text-white"
          >
            {stepNumber}
          </span>
          <h2 className="truncate text-[16px] font-bold tracking-[-0.01em] text-[#182019]">
            {title}
          </h2>
        </div>
        <span className="shrink-0 rounded-full bg-[#E2EFDA] px-[10px] py-[2px] text-[11px] font-semibold text-[#1E4D2B]">
          {tag}
        </span>
      </header>
      <div className="space-y-[10px]">{children}</div>
    </section>
  );
};