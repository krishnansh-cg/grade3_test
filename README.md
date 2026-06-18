# SwiftAI Academy — Grade 3: Planet Rescue

Welcome to **Planet Rescue**, an interactive coding adventure built for Grade 3 students. Drag and snap visual blocks to program your astronaut hero through mazes, open locked energy gates, collect fuel crystals, and reach the space portals!

---

## 🚀 Technical Stack & Libraries

The application is built on modern web technologies optimized for interactive, responsive learning layouts:
1. **Core UI**: React 19 (for modular visual elements) and Vite 8 (for ultra-fast dev server and client builds).
2. **Visual Logic (Blockly)**: Custom integration using Blockly core. Renders visual programming blocks natively and converts them to executable JavaScript sequences.
3. **Audio Management**: `Howler.js` (via a dedicated provider) for background music loops, SFX on movement, key collection, success triggers, and muting.
4. **Styling & Theme**: Tailwind CSS v4 alongside standard vanilla CSS modules, custom Google Font integration (Nunito), and a dark glassmorphism theme.
5. **Animations**: Framer Motion (`motion/react`) for smooth entry transitions, hint boxes, and modal slide-ins.

---

## 📁 Project Directory & Architecture

```mermaid
graph TD
  App[src/App.jsx] --> GS[src/screens/GradeSelect.jsx]
  App --> MM[src/screens/ModuleMap.jsx]
  App --> AP[src/screens/ActivityPlayer.jsx]
  
  AP --> BW[src/components/BlocklyWorkspace.jsx]
  AP --> GG[src/game/GameGrid.jsx]
  AP --> PC[src/game/PatternCards.jsx]
  AP --> CG[src/components/CosmoGuide.jsx]
  
  AP --> EB[src/blockly/executionBridge.js]
  EB --> SR[src/game/StepRunner.js]
  SR --> GE[src/game/GameEngine.js]
  
  App --> UP[src/hooks/useProgress.js]
  App --> UA[src/hooks/useAudio.js]
```

### Core Subsystems:
*   **Routing & Progression**:
    *   [`App.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/App.jsx): Controls routing state (`gradeSelect` ➡️ `moduleMap` ➡️ `activityPlayer`).
    *   [`GradeSelect.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/screens/GradeSelect.jsx): Grade Selection hub.
    *   [`ModuleMap.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/screens/ModuleMap.jsx): Displays the 5 educational modules, tracking progress percentage per module.
    *   [`useProgress.js`](file:///Users/krishnansh/Desktop/grade3_v1/src/hooks/useProgress.js): Manages unlocks and persists student progress metrics in `localStorage`.
*   **Gameplay & Player Workspace**:
    *   [`ActivityPlayer.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/screens/ActivityPlayer.jsx): The core player interface. Hosts the split-screen view, instruction banners, CosmoGuide dialogs, hint triggers, and validation flows.
    *   [`BlocklyWorkspace.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/components/BlocklyWorkspace.jsx): Native React wrapper around Blockly using `Blockly.inject` with automated `ResizeObserver` listener.
*   **Interpreter & Blockly Configuration**:
    *   [`blocklySetup.js`](file:///Users/krishnansh/Desktop/grade3_v1/src/blockly/blocklySetup.js): Defines custom Grade 3 blocks (movement directions, conditions, path selection).
    *   [`generators.js`](file:///Users/krishnansh/Desktop/grade3_v1/src/blockly/generators.js): Registers generators translating Blockly XML into JavaScript code strings.
    *   [`executionBridge.js`](file:///Users/krishnansh/Desktop/grade3_v1/src/blockly/executionBridge.js): Custom async runner that parses generated code, maps functions to the game engine, manages exclamations, and introduces visual delays.
*   **Grid Rendering & State Engine**:
    *   [`GameEngine.js`](file:///Users/krishnansh/Desktop/grade3_v1/src/game/GameEngine.js): Core coordinate grid state. Tracks player location, keys, doors, crystals, score, and state subscriptions.
    *   [`GameGrid.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/game/GameGrid.jsx): Flexbox-based layout container. Dynamically measures container width and height to scale cells to fit viewports fluidly.
    *   [`HeroSprite.jsx`](file:///Users/krishnansh/Desktop/grade3_v1/src/game/HeroSprite.jsx): Astronaut character rendering with speech bubble exclamations and animation mappings (idle, walk, fail, celebrate).

---

## 📋 Playable Activity Mapping (24 Activities)

Curriculum is structured following Bloom's Taxonomy, gradually scaling in complexity:

| Module | Activity | Name | Bloom Level | Mode | Core Concept |
|---|---|---|---|---|---|
| **Module 1: Sequences** | A01 | Command the Hero | L1 | Observe | Basic sequence execution |
| | A02 | Order Matters | L2 | Predict | Command order & orientation |
| | A03 | Plan Before You Play | L3 | Build | Direct coordinates pathing |
| | A04 | Broken Bot Rescue | L4 | Debug | Code debugging & correction |
| | A05 | Sequence Creator | L6 | Create | Free path planning |
| **Module 2: Loops** | A06 | Spot the Pattern | L1 | Observe | Pattern identification |
| | A07 | Loop the Hero | L2 | Predict | Loop count estimation |
| | A08 | Loop Maze Challenge | L3 | Build | Implementing loop blocks |
| | A09 | Loop Bug Hunt | L4 | Debug | Adjusting iteration counts |
| | A10 | Loop Creator | L6 | Create | Double-axis loops |
| **Module 3: Conditionals** | A11 | Everyday Conditionals | L1 | Observe | Path-tracing logic quiz |
| | A12 | Junction Choice | L3 | Build | Conditional path coding |
| | A13 | Door Dilemma | L3 | Build | If-statement verification |
| | A14 | Condition Breaker | L4 | Debug | Modifying locked door checks |
| | A15 | Conditional Masterclass | L6 | Create | Deep decision path solving |
| **Module 4: Integration** | A16 | Spot the Concept | L1 | Observe | Sequential, loop, and IF blocks |
| | A17 | Path Prediction | L2 | Predict | Multi-block tracing |
| | A18 | Integration Maze | L3 | Build | Complex grid pathing |
| | | A19 | Bug Hunter Integration | L4 | Debug | Code debugging |
| | | A20 | Mission Masterclass | L6 | Create | Multi-item custom route |
| **Module 5: Studio** | A21 | Mission Comparison | L5 | Evaluate | Code block efficiency |
| | A22 | Rescue Debrief | L4 | Debug | Integrated troubleshooting |
| | A23 | Story Studio | L6 | Create | Multi-item story-telling grid |
| | A24 | Planet Rescue HQ | L6 | Create | Double keys and bottleneck gates |

---

## 🛠️ Installation & Execution

### Prerequisites
Make sure you have Node.js (version 18 or above) installed.

### Setup and Running Locally
1. Install project dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the browser link outputted (typically `http://localhost:5173`) to play the game.

### Production Bundling
Compile and minify the client application:
```bash
npm run build
```
Vite generates production-ready assets inside the `dist/` directory.

---

## 🧠 Key Engineering Implementations

### 1. Blockly Standard Block Registry Integration
Imports from `'blockly'` register standard blocks directly on the shared workspace instance, resolving the registry conflicts that arise when importing only from `'blockly/core'`.

### 2. A21: Mission Comparison Workspace Setup
To support evaluating code efficiency side-by-side, the workspace config maps Program A (repeat loop) at coordinate `(20,20)` and Program B (4 stacked sequence blocks) at `(220,20)`. The `makeMove` async runner checks for a `won` or `lost` state internally and ignores additional trailing steps once the star portal has been reached.

### 3. A23: Complete Story Items (Key, Gate, Diamond)
The game engine supports separate `justCollectedKey` and `justCollectedCrystal` variables. If the player gathers the key, the runner exclaims `"Got the key! 🔑"`; if the player collects the fuel crystal, it exclaims `"Got the crystal! 💎"`. Surrounding obstacles create a bottleneck grid forcing the student to program the exact complete route.

### 4. A24: Obstacle Bottleneck Gate Security
Additional rock obstacles (`🪨`) surround the pathway in the grid settings for A24, preventing students from trespassing around doors and bypassing the keys. The student is forced to obtain Key 1, unlock Door 1, collect Key 2, and unlock Door 2 in a sequence.

### 5. Fluid GameGrid Resizing
A `ResizeObserver` monitors the game panel size, dynamically adjusting cells to maximize visual clarity and grid spacing across different viewport sizes.
