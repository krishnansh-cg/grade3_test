import { useState, useCallback, useRef } from 'react';

/**
 * Workspace state management for Blockly.
 * Manages workspace XML serialization, code generation triggers,
 * and block event tracking.
 */
export default function useBlockly() {
  const [workspaceXml, setWorkspaceXml] = useState(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [blockCount, setBlockCount] = useState(0);
  const workspaceRef = useRef(null);

  const onWorkspaceChange = useCallback((workspace) => {
    workspaceRef.current = workspace;
    // Count user blocks (excluding shadows)
    const blocks = workspace.getAllBlocks(false);
    setBlockCount(blocks.length);
  }, []);

  const getWorkspace = useCallback(() => workspaceRef.current, []);

  const clearWorkspace = useCallback(() => {
    if (workspaceRef.current) {
      workspaceRef.current.clear();
      setBlockCount(0);
      setGeneratedCode('');
    }
  }, []);

  const loadXml = useCallback((xml) => {
    setWorkspaceXml(xml);
  }, []);

  return {
    workspaceXml,
    generatedCode,
    setGeneratedCode,
    blockCount,
    workspaceRef,
    onWorkspaceChange,
    getWorkspace,
    clearWorkspace,
    loadXml,
  };
}
