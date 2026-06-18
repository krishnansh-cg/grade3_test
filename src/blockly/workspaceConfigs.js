/**
 * Returns a Blockly workspace config object for a given activity mode.
 *
 * Modes:
 * - 'observe' (L1): Read-only, pre-loaded program, no toolbox
 * - 'predict' (L2): Read-only except one editable field, no toolbox
 * - 'build'   (L3): Full editable, limited toolbox
 * - 'debug'   (L4): Step-through locked, tap to flag bugs
 * - 'create'  (L5/L6): Full editable, broader toolbox
 */

export function buildToolbox(availableBlocks) {
  // Group blocks by category
  const categories = {
    'MOVE COMMANDS': {
      kind: 'category',
      name: '🚀 Move',
      colour: '230',
      contents: [],
    },
    'LOOPS': {
      kind: 'category',
      name: '🔁 Loops',
      colour: '120',
      contents: [],
    },
    'CONDITIONS': {
      kind: 'category',
      name: '🚦 Conditions',
      colour: '65',
      contents: [],
    },
    'LOGIC': {
      kind: 'category',
      name: '🧠 Logic',
      colour: '210',
      contents: [],
    },
  };

  const blockCategoryMap = {
    move_right: 'MOVE COMMANDS',
    move_left: 'MOVE COMMANDS',
    move_up: 'MOVE COMMANDS',
    move_down: 'MOVE COMMANDS',
    controls_repeat_ext: 'LOOPS',
    controls_if: 'CONDITIONS',
    controls_ifelse: 'CONDITIONS',
    has_key: 'CONDITIONS',
    score_greater_than: 'CONDITIONS',
    in_safe_zone: 'CONDITIONS',
    logic_boolean: 'LOGIC',
    logic_compare: 'LOGIC',
  };

  availableBlocks.forEach(blockType => {
    const catName = blockCategoryMap[blockType] || 'MOVE COMMANDS';
    if (categories[catName]) {
      if (blockType === 'controls_repeat_ext') {
        categories[catName].contents.push({
          kind: 'block',
          type: 'controls_repeat_ext',
          inputs: {
            TIMES: {
              shadow: {
                type: 'math_number',
                fields: {
                  NUM: 4,
                },
              },
            },
          },
        });
      } else {
        categories[catName].contents.push({ kind: 'block', type: blockType });
      }
    }
  });

  // Only include categories that have blocks
  const populatedCategories = Object.values(categories)
    .filter(cat => cat.contents.length > 0);

  return {
    kind: 'categoryToolbox',
    contents: populatedCategories,
  };
}

export function getWorkspaceConfig(mode, availableBlocks = [], options = {}) {
  const base = {
    readOnly: false,
    trashcan: true,
    move: { scrollbars: true, drag: true, wheel: true },
    zoom: { controls: false, wheel: false, startScale: 1.0 },
    sounds: false,  // We handle our own SFX
    maxBlocks: options.maxBlocks || Infinity,
    renderer: 'zelos', // Rounded, kid-friendly renderer
  };

  switch (mode) {
    // L1: Pre-built program displayed, student taps blocks to label/identify
    case 'observe':
      return {
        ...base,
        readOnly: true,
        trashcan: false,
        toolbox: null,
        move: { scrollbars: false, drag: false, wheel: false },
      };

    // L2: Pre-built program shown, student interacts with one editable field
    case 'predict':
      return {
        ...base,
        readOnly: false,
        trashcan: false,
        toolbox: null,
        move: { scrollbars: false, drag: false, wheel: false },
      };

    // L3: Student builds from scratch using provided block set
    case 'build':
      return {
        ...base,
        toolbox: buildToolbox(availableBlocks),
        maxBlocks: options.maxBlocks || 20,
      };

    // L4: Pre-built buggy program, student must find and replace the wrong block
    // trashcan: true so students can delete blocks, and toolbox: provided so they can add replacements
    case 'debug':
      return {
        ...base,
        readOnly: false,
        trashcan: true,
        toolbox: buildToolbox(availableBlocks),
        move: { scrollbars: true, drag: true, wheel: true },
      };

    // L5/L6: Full open workspace
    case 'create':
      return {
        ...base,
        toolbox: buildToolbox(availableBlocks),
        maxBlocks: options.maxBlocks || 50,
        trashcan: true,
      };

    default:
      return base;
  }
}
