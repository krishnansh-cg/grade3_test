/**
 * SwiftAI Academy — Grade 3: Planet Rescue
 * Centralized color palette — dark blue-black space theme.
 * These mirror the CSS @theme tokens in index.css.
 */

export const COLORS = {
  /* backgrounds */
  bg:       '#04080F',
  surface:  '#07111F',
  surface2: '#0D1E35',
  border:   '#1A3A5C',

  /* primary accent — electric blue */
  g3:      '#2563EB',
  g3light: '#EFF6FF',
  g3dark:  '#1D4ED8',

  /* module accents */
  m1: '#2563EB',   // blue
  m2: '#10B981',   // teal
  m3: '#F59E0B',   // amber
  m4: '#EF4444',   // red
  mf: '#6366F1',   // indigo

  /* bloom levels */
  l1: '#3B82F6',
  l2: '#2563EB',
  l3: '#10B981',
  l4: '#F59E0B',
  l5: '#EF4444',
  l6: '#8B5CF6',

  /* misc */
  starGold:  '#FBBF24',
  starEmpty: '#0D1E35',
};

/** Module accent colors keyed by module ID */
export const MODULE_COLORS = {
  M1: COLORS.m1,
  M2: COLORS.m2,
  M3: COLORS.m3,
  M4: COLORS.m4,
  MF: COLORS.mf,
};

/** Bloom's taxonomy level colors */
export const BLOOM_COLORS = {
  L1: COLORS.l1,
  L2: COLORS.l2,
  L3: COLORS.l3,
  L4: COLORS.l4,
  L5: COLORS.l5,
  L6: COLORS.l6,
};

/** Bloom's taxonomy level labels */
export const BLOOM_LABELS = {
  L1: 'Remember',
  L2: 'Understand',
  L3: 'Apply',
  L4: 'Analyse',
  L5: 'Evaluate',
  L6: 'Create',
};
