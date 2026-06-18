import { javascriptGenerator, Order } from 'blockly/javascript';

export function registerGrade3Generators() {
  // ── Custom move commands ──────────────────────────────────────────────────
  javascriptGenerator.forBlock['move_right'] = () => 'moveRight();\n';
  javascriptGenerator.forBlock['move_left']  = () => 'moveLeft();\n';
  javascriptGenerator.forBlock['move_up']    = () => 'moveUp();\n';
  javascriptGenerator.forBlock['move_down']  = () => 'moveDown();\n';

  // ── Custom condition blocks ───────────────────────────────────────────────
  javascriptGenerator.forBlock['has_key'] = () =>
    ['heroHasKey()', Order.ATOMIC];

  javascriptGenerator.forBlock['score_greater_than'] = (block) => {
    const val = block.getFieldValue('VALUE');
    return [`heroScore() > ${val}`, Order.RELATIONAL];
  };

  javascriptGenerator.forBlock['in_safe_zone'] = () =>
    ['heroInSafeZone()', Order.ATOMIC];

  // ── sequence_label — wraps its statement body ────────────────────────────
  javascriptGenerator.forBlock['sequence_label'] = (block, generator) => {
    const body = generator.statementToCode(block, 'BODY');
    return body;
  };

  // ── Built-in loop blocks — explicit generators so they always work ───────
  // controls_repeat_ext: repeat N times { ... }
  javascriptGenerator.forBlock['controls_repeat_ext'] = (block, generator) => {
    const repeats = generator.valueToCode(block, 'TIMES', Order.ASSIGNMENT) || '0';
    const branch  = generator.statementToCode(block, 'DO');
    return `for (var __count = 0; __count < ${repeats}; __count++) {\n${branch}}\n`;
  };

  // controls_repeat: simple repeat (fixed number in field)
  javascriptGenerator.forBlock['controls_repeat'] = (block, generator) => {
    const repeats = parseInt(block.getFieldValue('TIMES'), 10) || 0;
    const branch  = generator.statementToCode(block, 'DO');
    return `for (var __count = 0; __count < ${repeats}; __count++) {\n${branch}}\n`;
  };

  // math_number — inline numeric literal (value block used inside loops)
  javascriptGenerator.forBlock['math_number'] = (block) => {
    const num = parseFloat(block.getFieldValue('NUM')) || 0;
    return [String(num), Order.ATOMIC];
  };

  // controls_if / controls_ifelse — used in Module 3 conditional activities
  javascriptGenerator.forBlock['controls_if'] = (block, generator) => {
    let code = '';
    const conditionCode = generator.valueToCode(block, 'IF0', Order.NONE) || 'false';
    const branch0       = generator.statementToCode(block, 'DO0');
    code += `if (${conditionCode}) {\n${branch0}}`;
    if (block.getInput('ELSE')) {
      const branchElse = generator.statementToCode(block, 'ELSE');
      code += ` else {\n${branchElse}}`;
    }
    return code + '\n';
  };

  // ── CUSTOM CONDITIONAL PATH CODING GENERATORS (A12) ──
  javascriptGenerator.forBlock['if_explorer_chooses'] = (block, generator) => {
    const path = block.getFieldValue('PATH');
    const branch = generator.statementToCode(block, 'DO');
    return `if (explorerChooses('${path}')) {\n${branch}}\n`;
  };

  javascriptGenerator.forBlock['reach_star'] = () => {
    return 'reachStar();\n';
  };
}
