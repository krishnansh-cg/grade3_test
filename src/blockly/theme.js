import * as Blockly from 'blockly';

export const planetRescueTheme = Blockly.Theme.defineTheme('planetRescue', {
  base: Blockly.Themes.Classic,
  blockStyles: {
    logic_blocks:     { colourPrimary: '#2563EB', colourSecondary: '#1D4ED8', colourTertiary: '#1E3A8A' },
    loop_blocks:      { colourPrimary: '#10B981', colourSecondary: '#059669', colourTertiary: '#064E3B' },
    math_blocks:      { colourPrimary: '#F59E0B', colourSecondary: '#D97706', colourTertiary: '#92400E' },
    text_blocks:      { colourPrimary: '#0EA5E9', colourSecondary: '#0284C7', colourTertiary: '#0C4A6E' },
    variable_blocks:  { colourPrimary: '#EF4444', colourSecondary: '#DC2626', colourTertiary: '#7F1D1D' },
    procedure_blocks: { colourPrimary: '#6366F1', colourSecondary: '#4F46E5', colourTertiary: '#312E81' },
  },
  categoryStyles: {
    logic_category:    { colour: '#2563EB' },
    loop_category:     { colour: '#10B981' },
    math_category:     { colour: '#F59E0B' },
    variable_category: { colour: '#EF4444' },
  },
  componentStyles: {
    workspaceBackgroundColour: '#04080F',
    toolboxBackgroundColour:   '#07111F',
    toolboxForegroundColour:   '#CBD5E1',
    flyoutBackgroundColour:    '#0D1E35',
    flyoutForegroundColour:    '#E2E8F0',
    scrollbarColour:           '#1D4ED8',
    insertionMarkerColour:     '#2563EB',
    insertionMarkerOpacity:    0.5,
    scrollbarOpacity:          0.6,
    cursorColour:              '#FBBF24',
  },
  fontStyle: { family: 'Nunito', size: 13, weight: '700' },
  startHats: false,
});
