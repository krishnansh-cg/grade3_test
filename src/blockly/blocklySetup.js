import * as Blockly from 'blockly';

export function defineGrade3Blocks() {
  // ── MOVE BLOCKS (Module 1) ──
  const moveBlocks = [
    { type: 'move_right', message0: '→  Move RIGHT', colour: 230 },
    { type: 'move_left',  message0: '←  Move LEFT',  colour: 230 },
    { type: 'move_up',    message0: '↑  Move UP',    colour: 230 },
    { type: 'move_down',  message0: '↓  Move DOWN',  colour: 230 },
  ];
  moveBlocks.forEach(b =>
    Blockly.common.defineBlocksWithJsonArray([{
      ...b,
      previousStatement: null,
      nextStatement: null,
      tooltip: `Move the hero one step ${b.type.split('_')[1]}`,
    }])
  );

  // ── CONDITION BLOCKS (Module 3) ──
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'has_key',
      message0: '🔑 hero has key',
      output: 'Boolean',
      colour: 65,
      tooltip: 'True if the hero is carrying the key item',
    },
    {
      type: 'score_greater_than',
      message0: '⭐ score > %1',
      args0: [{ type: 'field_number', name: 'VALUE', value: 3, min: 0, max: 10 }],
      output: 'Boolean',
      colour: 65,
      tooltip: 'True if the hero score exceeds the number',
    },
    {
      type: 'in_safe_zone',
      message0: '✅ in safe zone',
      output: 'Boolean',
      colour: 65,
      tooltip: 'True if the hero is standing in the safe zone',
    },
  ]);

  // ── LABEL BLOCK (for L1 identification activities) ──
  Blockly.common.defineBlocksWithJsonArray([{
    type: 'sequence_label',
    message0: '📋 Sequence: %1',
    args0: [{ type: 'input_statement', name: 'BODY' }],
    colour: 230,
    tooltip: 'A sequence of commands',
    previousStatement: null,
    nextStatement: null,
  }]);

  // ── CUSTOM CONDITIONAL PATH CODING BLOCKS (A12) ──
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: 'if_explorer_chooses',
      message0: 'if explorer chooses %1',
      args0: [{
        type: 'field_dropdown',
        name: 'PATH',
        options: [
          ['Path A', 'A'],
          ['Path B', 'B'],
          ['Path C', 'C'],
          ['Path D', 'D'],
          ['Path E', 'E']
        ]
      }],
      message1: '%1',
      args1: [{
        type: 'input_statement',
        name: 'DO'
      }],
      colour: 65,
      tooltip: 'Check if explorer chooses a specific path',
      previousStatement: null,
      nextStatement: null
    },
    {
      type: 'reach_star',
      message0: 'reach star',
      colour: 230,
      tooltip: 'Move the explorer along the path to reach the star portal',
      previousStatement: null,
      nextStatement: null
    }
  ]);
}
