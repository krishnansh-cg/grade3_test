import * as Blockly from 'blockly';

const ws = new Blockly.Workspace();
const repeatBlock = ws.newBlock('controls_repeat_ext');
const timesInput = repeatBlock.getInput('TIMES');
console.log('timesInput connection exists:', !!timesInput?.connection);

const numBlock = ws.newBlock('math_number');
numBlock.setFieldValue('4', 'NUM');
console.log('numBlock outputConnection exists:', !!numBlock.outputConnection);

try {
  timesInput.connection.connect(numBlock.outputConnection);
  console.log('Connected successfully!');
} catch (e) {
  console.error('Error connecting:', e.message);
}
