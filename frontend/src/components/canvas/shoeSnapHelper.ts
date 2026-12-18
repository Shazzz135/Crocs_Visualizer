import type { HoleId } from '@crocs/shared';
import { SHOE_VIEWBOX } from './crocsSvgData.js';
import type { LocalHoleSpec } from './shoeHoleConfig.js';

const MAX_SNAP_DIST_PX = 48;

interface SnapMatch {
  holeId: HoleId;
  distPx: number;
}

interface ShoeCandidate {
  svg: SVGSVGElement | null;
  isLeft: boolean;
}

interface PairSnapParams {
  leftSvg: SVGSVGElement | null;
  rightSvg: SVGSVGElement | null;
  clientX: number;
  clientY: number;
  sizeHoles: LocalHoleSpec[];
  occupiedHoleIds: Set<string>;
  sourceHoleId?: HoleId | null;
}

function findBestHoleOnShoe(
  shoe: ShoeCandidate,
  clientX: number,
  clientY: number,
  sizeHoles: LocalHoleSpec[],
  occupiedHoleIds: Set<string>,
  sourceHoleId?: HoleId | null
): SnapMatch | null {
  const { svg, isLeft } = shoe;
  if (!svg) return null;

  const rect = svg.getBoundingClientRect();
  if (
    clientX < rect.left - MAX_SNAP_DIST_PX ||
    clientX > rect.right + MAX_SNAP_DIST_PX ||
    clientY < rect.top - MAX_SNAP_DIST_PX ||
    clientY > rect.bottom + MAX_SNAP_DIST_PX
  ) {
    return null;
  }

  const ctm = svg.getScreenCTM();
  if (!ctm) return null;

  const pt = svg.createSVGPoint();
  const prefix = isLeft ? 'HL' : 'HR';
  let best: SnapMatch | null = null;

  for (const h of sizeHoles) {
    const hId = `${prefix}-${String(h.index).padStart(2, '0')}` as HoleId;
    // From catalog (!sourceHoleId): only snap to empty holes.
    // Moving an already-placed charm (sourceHoleId): allow occupied holes to swap.
    if (!sourceHoleId && occupiedHoleIds.has(hId)) continue;

    pt.x = isLeft ? h.x : SHOE_VIEWBOX.width - h.x;
    pt.y = h.y;
    const screenPt = pt.matrixTransform(ctm);
    const distPx = Math.hypot(clientX - screenPt.x, clientY - screenPt.y);

    if (distPx <= MAX_SNAP_DIST_PX && (!best || distPx < best.distPx)) {
      best = { holeId: hId, distPx };
    }
  }

  return best;
}

/**
 * Evaluates both shoes in true screen-space pixels so aspect-ratio compression,
 * CSS zoom/pan, and narrow inter-shoe gaps never skew snap targeting.
 */
export function findNearestHoleAcrossShoes({
  leftSvg,
  rightSvg,
  clientX,
  clientY,
  sizeHoles,
  occupiedHoleIds,
  sourceHoleId,
}: PairSnapParams): HoleId | null {
  const leftMatch = findBestHoleOnShoe(
    { svg: leftSvg, isLeft: true },
    clientX,
    clientY,
    sizeHoles,
    occupiedHoleIds,
    sourceHoleId
  );
  const rightMatch = findBestHoleOnShoe(
    { svg: rightSvg, isLeft: false },
    clientX,
    clientY,
    sizeHoles,
    occupiedHoleIds,
    sourceHoleId
  );

  if (!leftMatch) return rightMatch?.holeId ?? null;
  if (!rightMatch) return leftMatch.holeId;
  return leftMatch.distPx <= rightMatch.distPx ? leftMatch.holeId : rightMatch.holeId;
}
