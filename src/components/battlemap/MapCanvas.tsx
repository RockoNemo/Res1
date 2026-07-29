import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { BattleMap, MapToken } from '@/types';
import { clsx } from '@/lib/clsx';

interface Props {
  map: BattleMap;
  mode: 'select' | 'fog' | 'measure';
  onMoveToken: (tokenId: string, x: number, y: number) => void;
  onToggleFog: (index: number) => void;
  onSelectToken: (tokenId: string | null) => void;
  selectedTokenId: string | null;
}

export function MapCanvas({ map, mode, onMoveToken, onToggleFog, onSelectToken, selectedTokenId }: Props) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragTokenId, setDragTokenId] = useState<string | null>(null);
  const [paintingFog, setPaintingFog] = useState<boolean | null>(null);
  const [measureStart, setMeasureStart] = useState<{ x: number; y: number } | null>(null);
  const [measureEnd, setMeasureEnd] = useState<{ x: number; y: number } | null>(null);

  const width = map.cols * map.gridSize;
  const height = map.rows * map.gridSize;

  function getRelativePos(e: ReactPointerEvent) {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function cellIndex(x: number, y: number) {
    const col = Math.floor(x / map.gridSize);
    const row = Math.floor(y / map.gridSize);
    if (col < 0 || row < 0 || col >= map.cols || row >= map.rows) return -1;
    return row * map.cols + col;
  }

  function handlePointerMove(e: ReactPointerEvent) {
    const pos = getRelativePos(e);
    if (dragTokenId) {
      onMoveToken(dragTokenId, Math.max(0, Math.min(width, pos.x)), Math.max(0, Math.min(height, pos.y)));
    } else if (mode === 'fog' && paintingFog !== null) {
      const idx = cellIndex(pos.x, pos.y);
      if (idx >= 0 && map.fog[idx] !== paintingFog) onToggleFog(idx);
    } else if (mode === 'measure' && measureStart) {
      setMeasureEnd(pos);
    }
  }

  function handlePointerDown(e: ReactPointerEvent) {
    const pos = getRelativePos(e);
    if (mode === 'fog') {
      const idx = cellIndex(pos.x, pos.y);
      if (idx >= 0) {
        const next = !map.fog[idx];
        setPaintingFog(next);
        onToggleFog(idx);
      }
    } else if (mode === 'measure') {
      setMeasureStart(pos);
      setMeasureEnd(pos);
    } else {
      onSelectToken(null);
    }
  }

  function handlePointerUp() {
    setDragTokenId(null);
    setPaintingFog(null);
    if (mode === 'measure') {
      setMeasureStart(null);
      setMeasureEnd(null);
    }
  }

  const distanceFeet = measureStart && measureEnd
    ? Math.round((Math.hypot(measureEnd.x - measureStart.x, measureEnd.y - measureStart.y) / map.gridSize) * 5)
    : 0;

  return (
    <div
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="relative overflow-auto rounded-lg border border-ink-600 bg-ink-950 select-none touch-none"
      style={{ maxHeight: '70vh' }}
    >
      <div
        className="relative"
        style={{
          width, height,
          backgroundImage: map.backgroundImage
            ? `url(${map.backgroundImage})`
            : `repeating-linear-gradient(to right, rgba(212,175,55,0.15) 0, rgba(212,175,55,0.15) 1px, transparent 1px, transparent ${map.gridSize}px), repeating-linear-gradient(to bottom, rgba(212,175,55,0.15) 0, rgba(212,175,55,0.15) 1px, transparent 1px, transparent ${map.gridSize}px)`,
          backgroundSize: map.backgroundImage ? 'cover' : undefined,
          backgroundColor: '#211a2d',
        }}
      >
        {map.backgroundImage && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `repeating-linear-gradient(to right, rgba(212,175,55,0.25) 0, rgba(212,175,55,0.25) 1px, transparent 1px, transparent ${map.gridSize}px), repeating-linear-gradient(to bottom, rgba(212,175,55,0.25) 0, rgba(212,175,55,0.25) 1px, transparent 1px, transparent ${map.gridSize}px)`,
            }}
          />
        )}

        {map.fog.map((fogged, idx) => {
          if (!fogged) return null;
          const col = idx % map.cols;
          const row = Math.floor(idx / map.cols);
          return (
            <div
              key={idx}
              className="absolute bg-black/85 pointer-events-none"
              style={{ left: col * map.gridSize, top: row * map.gridSize, width: map.gridSize, height: map.gridSize }}
            />
          );
        })}

        {map.tokens.map((token) => (
          <TokenView
            key={token.id}
            token={token}
            selected={selectedTokenId === token.id}
            gridSize={map.gridSize}
            onPointerDown={(e) => {
              e.stopPropagation();
              setDragTokenId(token.id);
              onSelectToken(token.id);
            }}
          />
        ))}

        {mode === 'measure' && measureStart && measureEnd && (
          <>
            <svg className="absolute inset-0 pointer-events-none" width={width} height={height}>
              <line x1={measureStart.x} y1={measureStart.y} x2={measureEnd.x} y2={measureEnd.y} stroke="#eecf7d" strokeWidth={2} strokeDasharray="6 4" />
            </svg>
            <div
              className="absolute rounded bg-ink-900 border border-gold-500 px-2 py-0.5 text-xs text-gold-300 pointer-events-none"
              style={{ left: measureEnd.x + 8, top: measureEnd.y + 8 }}
            >
              {distanceFeet} ft.
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function TokenView({ token, selected, gridSize, onPointerDown }: { token: MapToken; selected: boolean; gridSize: number; onPointerDown: (e: ReactPointerEvent) => void }) {
  const size = gridSize * token.size;
  const initials = token.label.slice(0, 2).toUpperCase();
  return (
    <div
      onPointerDown={onPointerDown}
      className={clsx(
        'absolute flex items-center justify-center rounded-full font-heading text-sm shadow-lg cursor-grab active:cursor-grabbing border-2',
        selected ? 'border-gold-300 ring-2 ring-gold-400/50 z-10' : 'border-black/40',
      )}
      style={{
        left: token.x - size / 2, top: token.y - size / 2, width: size, height: size,
        backgroundColor: token.color, color: '#0d0a12',
      }}
      title={token.label}
    >
      {initials}
    </div>
  );
}
