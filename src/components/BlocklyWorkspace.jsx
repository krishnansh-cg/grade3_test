import { useRef, useEffect, useState } from 'react';
import * as Blockly from 'blockly';
import 'blockly/blocks';  // Load built-in block definitions
import { javascriptGenerator } from 'blockly/javascript';
import { planetRescueTheme } from '../blockly/theme';
import { defineGrade3Blocks } from '../blockly/blocklySetup';
import { registerGrade3Generators } from '../blockly/generators';
import { playSfx } from '../audio/audioEngine';

// Initialize custom blocks once at module level (before any workspace inject)
let _blocksInitialized = false;
function ensureBlocksInitialized() {
  if (_blocksInitialized) return;
  try {
    defineGrade3Blocks();
    registerGrade3Generators();
    _blocksInitialized = true;
  } catch (e) {
    console.warn('[BlocklyWorkspace] block init error:', e);
  }
}

/**
 * Custom React wrapper for Blockly workspace.
 * 
 * CRITICAL: Pass a unique `activityKey` prop that changes with each activity.
 * This triggers a full remount of the div and re-injection of Blockly,
 * ensuring the correct toolbox/mode is applied for each activity.
 */
export default function BlocklyWorkspaceComponent({
  config = {},
  initialXml = null,
  onWorkspaceChange,
  onCodeGenerate,
  onWorkspaceReady,
  className = '',
}) {
  const containerRef = useRef(null);
  const workspaceRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let workspace = null;
    let changeListener = null;
    let resizeObserver = null;

    try {
      // Ensure custom blocks are registered before injecting
      ensureBlocksInitialized();

      // Build inject options — merge config with theme
      const injectOptions = {
        trashcan: config.readOnly ? false : (config.trashcan ?? true),
        readOnly: config.readOnly ?? false,
        move: config.move ?? { scrollbars: true, drag: true, wheel: true },
        zoom: config.zoom ?? { controls: false, wheel: false, startScale: 0.9 },
        sounds: false,
        maxBlocks: config.maxBlocks ?? Infinity,
        renderer: 'zelos',
        theme: planetRescueTheme,
      };

      // Only add toolbox if it exists and we are not in read-only mode
      if (config.toolbox && !config.readOnly) {
        injectOptions.toolbox = config.toolbox;
      }

      // Inject
      workspace = Blockly.inject(containerRef.current, injectOptions);
      workspaceRef.current = workspace;

      // Load initial XML
      const xmlStr = initialXml || '<xml xmlns="https://developers.google.com/blockly/xml"></xml>';
      try {
        const dom = Blockly.utils.xml.textToDom(xmlStr);
        Blockly.Xml.domToWorkspace(dom, workspace);
      } catch (err) {
        console.warn('[BlocklyWorkspace] Failed to load initial XML:', err);
      }

      // Notify parent of ready workspace
      onWorkspaceReady?.(workspace);
      onWorkspaceChange?.(workspace);

      // Generate initial code
      if (onCodeGenerate) {
        try {
          const code = javascriptGenerator.workspaceToCode(workspace);
          onCodeGenerate(code);
        } catch (err) {
          console.warn('[BlocklyWorkspace] Initial code generation error:', err);
        }
      }

      // Listen for workspace changes + play SFX for block interactions
      changeListener = (event) => {
        // Fire drag SFX
        if (event.type === Blockly.Events.BLOCK_DRAG) {
          if (event.isStart) playSfx('drag_pickup');
          else              playSfx('drag_drop');
        }

        // Ignore purely visual events that don't affect program structure
        const ignoredTypes = [
          Blockly.Events.VIEWPORT_CHANGE,
          Blockly.Events.CLICK,
          Blockly.Events.TOOLBOX_ITEM_SELECT,
          Blockly.Events.THEME_CHANGE,
          Blockly.Events.BLOCK_DRAG,
        ];
        if (ignoredTypes.includes(event.type)) return;

        onWorkspaceChange?.(workspace);

        if (onCodeGenerate) {
          try {
            const code = javascriptGenerator.workspaceToCode(workspace);
            onCodeGenerate(code);
          } catch (err) {
            console.warn('[BlocklyWorkspace] Code generation error:', err);
          }
        }
      };
      workspace.addChangeListener(changeListener);

      // Handle resize
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          try { Blockly.svgResize(workspace); } catch (_) {}
        });
        resizeObserver.observe(containerRef.current);
      }
    } catch (err) {
      console.error('[BlocklyWorkspace] Initialization failed:', err);
      setError(err);
    }

    // Cleanup on unmount
    return () => {
      resizeObserver?.disconnect();
      try {
        if (workspace && changeListener) {
          workspace.removeChangeListener(changeListener);
        }
        workspace?.dispose();
      } catch (_) {}
      workspaceRef.current = null;
    };
  }, []); // Mounts once per key change

  if (error) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background: '#7F1D1D',
          color: '#FEE2E2',
          fontFamily: 'Nunito, sans-serif',
          fontWeight: 800,
          textAlign: 'center',
          borderRadius: 20,
          border: '2px solid #EF4444',
        }}
      >
        <span style={{ fontSize: '2.5rem', marginBottom: 12 }}>⚠️</span>
        <h3 style={{ fontSize: '1.25rem', marginBottom: 8 }}>Workspace Load Failed</h3>
        <p style={{ fontSize: '0.88rem', opacity: 0.9, marginBottom: 16 }}>{error.message || String(error)}</p>
        <pre
          style={{
            fontSize: '0.75rem',
            background: '#991B1B',
            padding: 12,
            borderRadius: 10,
            textAlign: 'left',
            maxWidth: '100%',
            overflowX: 'auto',
            fontFamily: 'monospace',
            color: '#FCA5A5',
          }}
        >
          {error.stack || ''}
        </pre>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: '100%',
        flexGrow: 1,
        minHeight: 320,  // CRITICAL: Blockly needs explicit non-zero height
        display: 'block',
        position: 'relative',
      }}
    />
  );
}
