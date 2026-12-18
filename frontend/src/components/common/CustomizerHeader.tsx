import React, { useEffect, useState } from 'react';
import type { CrocSize } from '@crocs/shared';

interface CustomizerHeaderProps {
  size: CrocSize;
  onReset: () => void;
}

export const CustomizerHeader: React.FC<CustomizerHeaderProps> = ({
  size,
  onReset,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    if (!confirmingReset) return;
    const timer = window.setTimeout(() => setConfirmingReset(false), 3000);
    return () => window.clearTimeout(timer);
  }, [confirmingReset]);

  const handleResetClick = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    onReset();
  };

  return (
    <header className="flex items-center justify-between pb-1 lg:pb-1.5 border-b border-emerald-900/60 shrink-0 gap-1">
      <div className="min-w-0">
        <h1 className="text-xs sm:text-sm lg:text-base font-bold text-white tracking-wide truncate">
          CROCS CUSTOMIZER
        </h1>
        <p className="hidden lg:block [@media(max-height:520px)]:hidden text-[11px] text-emerald-400/80">
          Design your pair with authentic Jibbitz
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <span
          data-testid="size-badge"
          className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-emerald-950 text-emerald-300 border border-emerald-700/60 rounded-full"
        >
          {size}
        </span>

        {/* Deliberate 2-Click Reset Button */}
        <button
          type="button"
          onClick={handleResetClick}
          onBlur={() => setConfirmingReset(false)}
          data-testid="reset-customizer-btn"
          data-confirming={confirmingReset ? 'true' : 'false'}
          title={confirmingReset ? 'Click again to clear placed charms and reset' : 'Reset: Click twice to clear canvas'}
          className={`flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full border transition-all cursor-pointer shadow-sm active:scale-95 ${
            confirmingReset
              ? 'text-white bg-red-600 hover:bg-red-500 border-red-400'
              : 'text-emerald-300 hover:text-white bg-emerald-950 hover:bg-red-950/80 border-emerald-700/60 hover:border-red-500/60'
          }`}
        >
          <svg
            className={`w-3 h-3 ${confirmingReset ? 'text-white' : 'text-emerald-400'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span>{confirmingReset ? 'Confirm?' : 'Reset'}</span>
        </button>
      </div>
    </header>
  );
};
