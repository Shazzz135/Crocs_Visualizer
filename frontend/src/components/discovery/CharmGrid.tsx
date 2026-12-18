import React, { useRef } from 'react';
import type { JibbitzItem, ScoredJibbitzItem } from '@crocs/shared';
import { useCharmDrag } from '../../context/useCharmDrag.js';

interface CharmGridProps {
  items: (JibbitzItem | ScoredJibbitzItem)[];
  totalCount?: number;
  hasMore?: boolean;
  onLoadMore?: () => void;
  selectedCharmId?: string;
  onSelectCharm: (charm: JibbitzItem) => void;
}

export const CharmGrid: React.FC<CharmGridProps> = ({
  items,
  totalCount,
  hasMore = false,
  onLoadMore,
  selectedCharmId,
  onSelectCharm,
}) => {
  const { startDrag } = useCharmDrag();
  const pointerStartRef = useRef<{
    x: number;
    y: number;
    item: JibbitzItem;
    isTouch: boolean;
    startedDrag: boolean;
    scrolled: boolean;
  } | null>(null);

  const handlePointerDown = (item: JibbitzItem, e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const isTouch = e.pointerType === 'touch';
    const startX = e.clientX;
    const startY = e.clientY;
    let holdTimer: number | null = null;

    pointerStartRef.current = {
      x: startX,
      y: startY,
      item,
      isTouch,
      startedDrag: false,
      scrolled: false,
    };

    const beginDrag = (x: number, y: number) => {
      if (!pointerStartRef.current || pointerStartRef.current.startedDrag) return;
      pointerStartRef.current.startedDrag = true;
      startDrag(item, { x, y });
      cleanup();
    };

    if (isTouch) {
      holdTimer = window.setTimeout(() => {
        if (pointerStartRef.current && !pointerStartRef.current.scrolled) {
          beginDrag(pointerStartRef.current.x, pointerStartRef.current.y);
        }
      }, 220);
    }

    const handlePointerMove = (moveEvt: PointerEvent) => {
      const state = pointerStartRef.current;
      if (!state) return;
      const dx = moveEvt.clientX - state.x;
      const dy = moveEvt.clientY - state.y;
      const dist = Math.hypot(dx, dy);

      if (state.isTouch) {
        // Horizontal pull toward the shoe initiates drag; vertical swipe scrolls naturally
        if (dx > 14 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          beginDrag(moveEvt.clientX, moveEvt.clientY);
        } else if (Math.abs(dy) > 10 || dist > 16) {
          state.scrolled = true;
          cleanup();
        }
        return;
      }

      if (dist > 6) {
        beginDrag(moveEvt.clientX, moveEvt.clientY);
      }
    };

    const handlePointerUp = () => {
      if (pointerStartRef.current && !pointerStartRef.current.startedDrag && !pointerStartRef.current.scrolled) {
        onSelectCharm(item);
      }
      cleanup();
    };

    const cleanup = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', cleanup);
      pointerStartRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', cleanup);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center text-emerald-400/80 bg-[#010806]/90 rounded-xl border border-emerald-900/80 my-auto">
        <p className="text-xs font-semibold text-emerald-200">No matching Jibbitz found</p>
        <p className="text-[11px] text-emerald-400/70 mt-1 max-w-xs">
          Try a different keyword or toggle more category filters.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full">
      <div
        tabIndex={0}
        aria-label="Jibbitz charms catalog grid"
        style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
        className="grid grid-cols-3 lg:grid-cols-4 gap-1.5 lg:gap-2 overflow-y-auto overscroll-contain touch-pan-y p-1.5 lg:p-2 bg-[#010806]/90 rounded-xl border border-emerald-900/80 scrollbar-thin scrollbar-thumb-emerald-800 scrollbar-track-transparent flex-1 min-h-0 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
      >
        {items.map((item) => {
          const isSelected = selectedCharmId === item.id;
          const score = 'score' in item ? (item as ScoredJibbitzItem).score : undefined;

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              data-testid="charm-card"
              data-charm-id={item.id}
              style={{ touchAction: 'pan-y' }}
              onPointerDown={(e) => handlePointerDown(item, e)}
              title={`${item.name} (${item.category}) - Drag onto shoe or click to place`}
              className={`group relative flex flex-col items-center justify-center p-1.5 sm:p-2 rounded-xl border transition-all aspect-square focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-grab active:cursor-grabbing select-none ${
                isSelected
                  ? 'border-emerald-400 bg-emerald-950/90 shadow-md shadow-emerald-500/30 ring-1 ring-emerald-400'
                  : 'border-emerald-950/80 hover:border-emerald-700/70 bg-[#05110d]/70 hover:bg-[#091e17]'
              }`}
            >
              <div className="w-10 h-10 flex items-center justify-center relative pointer-events-none">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  draggable={false}
                  className="max-w-full max-h-full object-contain drop-shadow transition-transform duration-150 group-hover:scale-110 pointer-events-none"
                />
              </div>

              <span className="text-[10px] text-emerald-300/80 group-hover:text-emerald-100 truncate w-full text-center mt-1 transition-colors pointer-events-none">
                {item.name}
              </span>

              {score !== undefined && score > 0.8 && (
                <span
                  title="Semantic Match"
                  className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-emerald-950 pointer-events-none"
                />
              )}
            </div>
          );
        })}

        {hasMore && onLoadMore && (
          <div className="col-span-full flex justify-center py-2">
            <button
              type="button"
              data-testid="load-more-charms-btn"
              onClick={onLoadMore}
              className="px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:text-white bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-700/60 rounded-lg transition-colors cursor-pointer"
            >
              View more ({items.length} / {totalCount ?? items.length})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
