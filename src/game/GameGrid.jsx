import { useMemo, useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import HeroSprite from './HeroSprite';
import { COLORS } from '../constants/colors';

/**
 * GameGrid — Renders the game grid for Planet Rescue activities.
 *
 * Props:
 * @param {number} rows - Number of grid rows
 * @param {number} cols - Number of grid columns
 * @param {Object} heroPos - { row, col } hero position (1-indexed)
 * @param {string} heroState - Hero animation state
 * @param {Object|null} goalPos - { row, col } goal position
 * @param {Array} cells - Array of special cell configs [{ row, col, type, item }]
 * @param {Array} path - Array of visited positions for path trail
 * @param {string} className - Additional CSS class
 */
export default function GameGrid({
  rows = 3,
  cols = 3,
  heroPos = { row: 1, col: 1 },
  heroState = 'idle',
  goalPos = null,
  cells = [],
  path = [],
  className = '',
  speechText = '',
}) {
  const containerRef = useRef(null);
  const [containerDimensions, setContainerDimensions] = useState({ width: 300, height: 300 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      setContainerDimensions({ width, height });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Build cell map for quick lookups
  const cellMap = useMemo(() => {
    const map = new Map();
    cells.forEach(c => map.set(`${c.row},${c.col}`, c));
    return map;
  }, [cells]);

  // Build path set for trail visualization
  const pathSet = useMemo(() => {
    return new Set(path.map(p => `${p.row},${p.col}`));
  }, [path]);

  // Calculate cell size dynamically based on available container dimensions
  const GRID_PADDING = 12;
  const GAP = 2;
  
  const maxCellWidth = (containerDimensions.width - GRID_PADDING * 2 - (cols - 1) * GAP) / cols;
  const maxCellHeight = (containerDimensions.height - GRID_PADDING * 2 - (rows - 1) * GAP) / rows;
  // Fall back to a minimum of 40px for safety, and scale up dynamically without hard cap
  const cellSize = Math.max(40, Math.floor(Math.min(maxCellWidth, maxCellHeight)));

  const gridStyle = {
    display: 'grid',
    gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
    gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
    gap: `${GAP}px`,
    padding: `${GRID_PADDING}px`,
    background: 'rgba(26, 16, 64, 0.6)',
    borderRadius: 20,
    border: `2px solid ${COLORS.border}`,
    position: 'relative',
  };

  // Cell renderer
  const renderCell = (row, col) => {
    const key = `${row},${col}`;
    const cell = cellMap.get(key);
    const isGoal = goalPos && row === goalPos.row && col === goalPos.col;
    const isPath = pathSet.has(key);
    const isStart = row === heroPos.row && col === heroPos.col && path.length === 0;

    let bgColor = 'rgba(45, 32, 96, 0.3)'; // default empty cell
    let content = null;
    let borderColor = 'rgba(59, 32, 144, 0.4)';

    if (isGoal) {
      bgColor = 'rgba(251, 191, 36, 0.15)';
      borderColor = 'rgba(251, 191, 36, 0.4)';
      content = <span style={{ fontSize: cellSize * 0.5 }}>⭐</span>;
    }
    if (cell?.type === 'obstacle') {
      bgColor = 'rgba(239, 68, 68, 0.2)';
      borderColor = 'rgba(239, 68, 68, 0.4)';
      content = <span style={{ fontSize: cellSize * 0.4 }}>🪨</span>;
    }
    if (cell?.type === 'door') {
      bgColor = 'rgba(245, 158, 11, 0.15)';
      content = <span style={{ fontSize: cellSize * 0.4 }}>🚪</span>;
    }
    if (cell?.type === 'safe_zone') {
      bgColor = 'rgba(34, 197, 94, 0.15)';
      borderColor = 'rgba(34, 197, 94, 0.4)';
      content = <span style={{ fontSize: cellSize * 0.3 }}>✅</span>;
    }
    if (cell?.item === 'key') {
      content = <span style={{ fontSize: cellSize * 0.4 }}>🔑</span>;
    }
    if (cell?.item === 'crystal') {
      content = <span style={{ fontSize: cellSize * 0.4 }}>💎</span>;
    }
    if (isPath) {
      bgColor = 'rgba(99, 102, 241, 0.12)';
    }

    return (
      <div
        key={key}
        style={{
          width: cellSize,
          height: cellSize,
          borderRadius: 8,
          background: bgColor,
          border: `1px solid ${borderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gridRow: row,
          gridColumn: col,
          position: 'relative',
          transition: 'background 0.3s ease',
        }}
      >
        {content}
      </div>
    );
  };

  // Build grid cells
  const gridCells = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      gridCells.push(renderCell(r, c));
    }
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        overflow: 'visible',
      }}
    >
      <div style={gridStyle}>
        {gridCells}

        {/* Hero sprite overlaid on grid */}
        <HeroSprite
          row={heroPos.row}
          col={heroPos.col}
          cellSize={cellSize}
          gap={GAP}
          state={heroState}
          speechText={speechText}
        />
      </div>
    </div>
  );
}
