// Grade 3 Activity Configuration for Planet Rescue



export const grade3Data = [
  // ── MODULE 4: ALL SYSTEMS GO (INTEGRATION) ──
  {
    id: 'M4',
    name: 'Module 4: All Systems Go',
    subtitle: 'Sequences, loops, and conditions combined',
    musicKey: 'm4',
    activities: [
      {
        id: 'G3-M4-A16',
        num: 16,
        name: 'Spot the Concept',
        bloom: 'L1',
        type: 'Grid',
        instruction: 'Observe this integrated program! Press RUN PROGRAM to see how sequence, loop, and IF blocks combine to unlock the path.',
        hints: [
          'The program first loops DOWN to get the key, then uses an IF block to open the door.',
          'Watch the step highlighting to trace which blocks are executing.'
        ],
        blockly: {
          mode: 'observe',
          availableBlocks: ['move_right', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key'],
          initialXml: `
            <xml xmlns="https://developers.google.com/blockly/xml">
              <block type="controls_repeat_ext" x="20" y="20">
                <value name="TIMES">
                  <shadow type="math_number">
                    <field name="NUM">2</field>
                  </shadow>
                </value>
                <statement name="DO">
                  <block type="move_down"></block>
                </statement>
                <next>
                  <block type="move_right">
                    <next>
                      <block type="controls_if">
                        <value name="IF0">
                          <block type="has_key"></block>
                        </value>
                        <statement name="DO0">
                          <block type="move_right"></block>
                        </statement>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </xml>
          `
        },
        config: {
          rows: 3,
          cols: 3,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 3, col: 3 },
          cells: [
            { row: 3, col: 1, type: 'empty', item: 'key' },
            { row: 3, col: 2, type: 'door' }
          ]
        }
      },
      {
        id: 'G3-M4-A17',
        num: 17,
        name: 'Path Prediction',
        bloom: 'L2',
        type: 'Grid',
        instruction: 'Analyze the program! If the loop repeats 3 times, where will the hero end up?',
        hints: [
          'Inside the loop, the hero moves RIGHT.',
          'Look at the grid: the hero starts at Row 1, Col 1.'
        ],
        predictionQuestion: {
          text: 'Where will the hero stop if the loop repeats 3 times?',
          options: [
            'Row 1, Col 4 (star portal)',
            'Row 1, Col 3 (short of star)',
            'Row 2, Col 4 (lost)'
          ],
          correctIndex: 0
        },
        blockly: {
          mode: 'predict',
          availableBlocks: ['move_right', 'controls_repeat_ext'],
          initialXml: `
            <xml xmlns="https://developers.google.com/blockly/xml">
              <block type="controls_repeat_ext" x="20" y="20">
                <value name="TIMES">
                  <shadow type="math_number">
                    <field name="NUM">3</field>
                  </shadow>
                </value>
                <statement name="DO">
                  <block type="move_right"></block>
                </statement>
              </block>
            </xml>
          `
        },
        config: {
          rows: 2,
          cols: 4,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 1, col: 4 },
          cells: []
        }
      },
      {
        id: 'G3-M4-A18',
        num: 18,
        name: 'Integration Maze',
        bloom: 'L3',
        type: 'Grid',
        instruction: 'Solve the integration maze! Loop DOWN to get the key, move right, and check IF you have the key to go DOWN to the goal.',
        hints: [
          'Repeat DOWN 2 times to collect the key.',
          'Move RIGHT once, then use an IF block to move DOWN to the star.'
        ],
        blockly: {
          mode: 'build',
          availableBlocks: ['move_right', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key'],
          maxBlocks: 10
        },
        config: {
          rows: 4,
          cols: 3,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 4, col: 2 },
          cells: [
            { row: 3, col: 1, type: 'empty', item: 'key' },
            { row: 3, col: 2, type: 'door' },
            { row: 1, col: 2, type: 'obstacle' },
            { row: 2, col: 2, type: 'obstacle' },
            { row: 4, col: 1, type: 'obstacle' }
          ]
        }
      },
      {
        id: 'G3-M4-A19',
        num: 19,
        name: 'Bug Hunter Integration',
        bloom: 'L4',
        type: 'Grid',
        instruction: 'Find the bug in this combined loop and conditional program! Correct the repeat number so the hero opens the door.',
        hints: [
          'The hero needs to move RIGHT 2 times to get the key. Currently, the loop count is 1.',
          'Change the repeat loop count from 1 to 2.'
        ],
        blockly: {
          mode: 'debug',
          availableBlocks: ['move_right', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key'],
          initialXml: `
            <xml xmlns="https://developers.google.com/blockly/xml">
              <block type="controls_repeat_ext" x="20" y="20">
                <value name="TIMES">
                  <shadow type="math_number">
                    <field name="NUM">1</field>
                  </shadow>
                </value>
                <statement name="DO">
                  <block type="move_right"></block>
                </statement>
                <next>
                  <block type="controls_if">
                    <value name="IF0">
                      <block type="has_key"></block>
                    </value>
                    <statement name="DO0">
                      <block type="move_down"></block>
                    </statement>
                  </block>
                </next>
              </block>
            </xml>
          `
        },
        config: {
          rows: 2,
          cols: 3,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 2, col: 3 },
          cells: [
            { row: 1, col: 3, type: 'empty', item: 'key' },
            { row: 2, col: 3, type: 'door' }
          ]
        }
      },
      {
        id: 'G3-M4-A20',
        num: 20,
        name: 'Mission Masterclass Studio',
        bloom: 'L6',
        type: 'Grid',
        conceptConnection: 'Computer Science',
        instruction: 'Design a complete program to solve this grid! Combine sequences, loops, and conditions to reach the portal.',
        hints: [
          'Loop right 3 times, pick up the key, then use an IF block to open the door downwards.',
          'Avoid the obstacles!'
        ],
        blockly: {
          mode: 'create',
          availableBlocks: ['move_right', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key'],
          maxBlocks: 12
        },
        config: {
          rows: 4,
          cols: 4,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 4, col: 4 },
          cells: [
            { row: 1, col: 4, type: 'empty', item: 'key' },
            { row: 2, col: 4, type: 'door' },
            { row: 2, col: 2, type: 'obstacle' },
            { row: 3, col: 3, type: 'obstacle' },
            { row: 4, col: 3, type: 'obstacle' }
          ]
        }
      }
    ]
  },

  // ── MODULE 5: PLANET RESCUE HQ (FINAL BUILD) ──
  {
    id: 'MF',
    name: 'Module 5: Planet Rescue HQ',
    subtitle: 'Design and present your own missions',
    musicKey: 'final',
    activities: [
      {
        id: 'G3-MF-A21',
        num: 21,
        name: 'Mission Comparison',
        bloom: 'L5',
        type: 'Grid',
        instruction: 'Evaluate these two solutions! Read the blocks and decide which is more efficient.',
        hints: [
          'Look at how many blocks are used in Program A vs Program B.',
          'Using loops saves blocks!'
        ],
        predictionQuestion: {
          text: 'Which program is more efficient (uses fewer blocks total)?',
          options: [
            'Program A: using a repeat loop',
            'Program B: writing move commands out 4 times',
            'Both are equally efficient'
          ],
          correctIndex: 0
        },
        blockly: {
          mode: 'predict',
          availableBlocks: ['move_right', 'controls_repeat_ext'],
          initialXml: `
            <xml xmlns="https://developers.google.com/blockly/xml">
              <block type="controls_repeat_ext" x="20" y="20">
                <value name="TIMES">
                  <shadow type="math_number">
                    <field name="NUM">4</field>
                  </shadow>
                </value>
                <statement name="DO">
                  <block type="move_right"></block>
                </statement>
              </block>
              <block type="move_right" x="220" y="20">
                <next>
                  <block type="move_right">
                    <next>
                      <block type="move_right">
                        <next>
                          <block type="move_right"></block>
                        </next>
                      </block>
                    </next>
                  </block>
                </next>
              </block>
            </xml>
          `
        },
        config: {
          rows: 1,
          cols: 5,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 1, col: 5 },
          cells: []
        }
      },
      {
        id: 'G3-MF-A22',
        num: 22,
        name: 'Rescue Debrief',
        bloom: 'L4',
        type: 'Grid',
        instruction: 'Find and fix TWO bugs! The repeat count is too small, and the door condition checks score instead of key.',
        hints: [
          'Change the repeat loop count from 2 to 3 to reach the key.',
          'Replace the score check inside the IF statement with a "hero has key" check.'
        ],
        blockly: {
          mode: 'debug',
          availableBlocks: ['move_right', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key', 'score_greater_than'],
          initialXml: `
            <xml xmlns="https://developers.google.com/blockly/xml">
              <block type="controls_repeat_ext" x="20" y="20">
                <value name="TIMES">
                  <shadow type="math_number">
                    <field name="NUM">2</field>
                  </shadow>
                </value>
                <statement name="DO">
                  <block type="move_right"></block>
                </statement>
                <next>
                  <block type="controls_if">
                    <value name="IF0">
                      <block type="score_greater_than">
                        <field name="VALUE">5</field>
                      </block>
                    </value>
                    <statement name="DO0">
                      <block type="move_down">
                        <next>
                          <block type="move_down"></block>
                        </next>
                      </block>
                    </statement>
                  </block>
                </next>
              </block>
            </xml>
          `
        },
        config: {
          rows: 3,
          cols: 4,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 3, col: 4 },
          cells: [
            { row: 1, col: 4, type: 'empty', item: 'key' },
            { row: 2, col: 4, type: 'door' },
            { row: 3, col: 1, type: 'obstacle' },
            { row: 3, col: 2, type: 'obstacle' },
            { row: 3, col: 3, type: 'obstacle' }
          ]
        }
      },
      {
        id: 'G3-MF-A23',
        num: 23,
        name: 'Story Studio',
        bloom: 'L6',
        type: 'Grid',
        instruction: 'Build a space story! Navigate through the grid to collect the fuel crystal, open the energy gate, and reach safety.',
        hints: [
          'Get the key at (1,3), check IF has key to open the door at (2,3), collect the crystal at (3,3), then reach safety.',
          'Keep your workspace clean and tidy.'
        ],
        blockly: {
          mode: 'create',
          availableBlocks: ['move_right', 'move_down', 'move_left', 'move_up', 'controls_repeat_ext', 'controls_if', 'has_key'],
          maxBlocks: 15
        },
        config: {
          rows: 4,
          cols: 4,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 4, col: 4 },
          cells: [
            { row: 1, col: 3, type: 'empty', item: 'key' },
            { row: 2, col: 1, type: 'obstacle' },
            { row: 2, col: 2, type: 'obstacle' },
            { row: 2, col: 3, type: 'door' },
            { row: 2, col: 4, type: 'obstacle' },
            { row: 3, col: 1, type: 'obstacle' },
            { row: 3, col: 2, type: 'obstacle' },
            { row: 3, col: 3, type: 'empty', item: 'crystal' },
            { row: 3, col: 4, type: 'obstacle' }
          ]
        }
      },
      {
        id: 'G3-MF-A24',
        num: 24,
        name: 'Planet Rescue HQ',
        bloom: 'L6',
        type: 'Grid',
        conceptConnection: 'Software Engineer',
        instruction: 'The ultimate space mission! Program your hero through the asteroid gates. Combine sequences, loops, and conditions with no templates.',
        hints: [
          'Use a loop to go right, check conditions for multiple locked gates, and reach the home base!',
          'Verify every step of your algorithm.'
        ],
        blockly: {
          mode: 'create',
          availableBlocks: ['move_right', 'move_left', 'move_up', 'move_down', 'controls_repeat_ext', 'controls_if', 'has_key'],
          maxBlocks: 20
        },
        config: {
          rows: 5,
          cols: 5,
          startPos: { row: 1, col: 1 },
          goalPos: { row: 5, col: 5 },
          cells: [
            { row: 1, col: 3, type: 'empty', item: 'key' },
            { row: 1, col: 4, type: 'obstacle' },
            { row: 1, col: 5, type: 'obstacle' },
            { row: 2, col: 1, type: 'obstacle' },
            { row: 2, col: 2, type: 'obstacle' },
            { row: 2, col: 3, type: 'door' },
            { row: 2, col: 4, type: 'obstacle' },
            { row: 2, col: 5, type: 'obstacle' },
            { row: 3, col: 1, type: 'obstacle' },
            { row: 3, col: 2, type: 'obstacle' },
            { row: 3, col: 5, type: 'obstacle' },
            { row: 4, col: 1, type: 'obstacle' },
            { row: 4, col: 2, type: 'obstacle' },
            { row: 4, col: 3, type: 'obstacle' },
            { row: 4, col: 4, type: 'empty', item: 'key' },
            { row: 4, col: 5, type: 'obstacle' },
            { row: 5, col: 1, type: 'obstacle' },
            { row: 5, col: 2, type: 'obstacle' },
            { row: 5, col: 3, type: 'obstacle' },
            { row: 5, col: 4, type: 'door' }
          ]
        }
      }
    ]
  }
];
