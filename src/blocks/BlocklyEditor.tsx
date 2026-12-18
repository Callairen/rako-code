import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as Blockly from 'blockly/core';
import * as LocaleId from 'blockly/msg/id';
import * as LocaleEn from 'blockly/msg/en';
import 'blockly/blocks';
import { useTranslation } from 'react-i18next';
import type { Program } from '../engine/types';
import type { BlockKey } from '../curriculum/types';
import { defineBlocks } from './definitions';
import { rakoTheme } from './theme';
import { buildToolbox } from './toolbox';
import { workspaceToProgram } from './toAst';
import { programToState } from './fromAst';

export interface EditorHandle {
  getProgram: () => Program;
  getState: () => Record<string, unknown>;
  setProgram: (p: Program) => void;
  setState: (s: Record<string, unknown>) => void;
  clear: () => void;
  highlight: (blockId: string | null) => void;
  undo: () => void;
  redo: () => void;
}

interface Props {
  toolbox: BlockKey[];
  /** Initial workspace state (draft) or program (starter blocks). */
  initialState?: Record<string, unknown> | null;
  readOnly?: boolean;
  onChange?: (program: Program, state: Record<string, unknown>) => void;
  className?: string;
  ariaLabel?: string;
}

/** Thin React wrapper around a Blockly workspace. Keeps Blockly out of React's render cycle. */
export const BlocklyEditor = forwardRef<EditorHandle, Props>(function BlocklyEditor(
  { toolbox, initialState, readOnly = false, onChange, className, ariaLabel },
  ref,
) {
  const { t, i18n } = useTranslation();
  const host = useRef<HTMLDivElement>(null);
  const wsRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const lastHighlight = useRef<string | null>(null);
  const toolboxKey = toolbox.join(',');

  useEffect(() => {
    if (!host.current) return;
    Blockly.setLocale((i18n.language === 'en' ? LocaleEn : LocaleId) as unknown as Record<string, string>);
    defineBlocks(t);
    const ws = Blockly.inject(host.current, {
      toolbox: readOnly
        ? undefined
        : (buildToolbox(toolbox, t) as unknown as Blockly.utils.toolbox.ToolboxDefinition),
      theme: rakoTheme(),
      renderer: 'zelos',
      media: `${import.meta.env.BASE_URL}blockly-media/`,
      sounds: false,
      readOnly,
      trashcan: !readOnly,
      zoom: {
        controls: !readOnly,
        wheel: false,
        startScale: 0.95,
        maxScale: 1.6,
        minScale: 0.5,
        scaleSpeed: 1.15,
      },
      move: { scrollbars: true, drag: true, wheel: true },
      grid: { spacing: 28, length: 2, colour: '#D4EAF9', snap: true },
    });
    wsRef.current = ws;
    if (initialState) Blockly.serialization.workspaces.load(initialState, ws);
    const listener = (e: Blockly.Events.Abstract) => {
      if (e.isUiEvent || !changeRef.current) return;
      changeRef.current(
        workspaceToProgram(ws),
        Blockly.serialization.workspaces.save(ws) as Record<string, unknown>,
      );
    };
    ws.addChangeListener(listener);
    const ro = new ResizeObserver(() => Blockly.svgResize(ws));
    ro.observe(host.current);
    return () => {
      ro.disconnect();
      ws.dispose();
      wsRef.current = null;
    };
    // The workspace is rebuilt only when the toolbox, language or mode changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toolboxKey, i18n.language, readOnly]);

  useImperativeHandle(
    ref,
    () => ({
      getProgram: () => (wsRef.current ? workspaceToProgram(wsRef.current) : []),
      getState: () =>
        wsRef.current
          ? (Blockly.serialization.workspaces.save(wsRef.current) as Record<string, unknown>)
          : {},
      setProgram: (p) => {
        const ws = wsRef.current;
        if (!ws) return;
        Blockly.Events.disable();
        ws.clear();
        Blockly.serialization.workspaces.load(programToState(p), ws);
        Blockly.Events.enable();
        changeRef.current?.(
          workspaceToProgram(ws),
          Blockly.serialization.workspaces.save(ws) as Record<string, unknown>,
        );
      },
      setState: (s) => {
        const ws = wsRef.current;
        if (!ws) return;
        ws.clear();
        Blockly.serialization.workspaces.load(s, ws);
      },
      clear: () => wsRef.current?.clear(),
      highlight: (id) => {
        const ws = wsRef.current;
        if (!ws) return;
        if (lastHighlight.current) ws.highlightBlock(lastHighlight.current, false);
        if (id) ws.highlightBlock(id, true);
        lastHighlight.current = id;
      },
      undo: () => wsRef.current?.undo(false),
      redo: () => wsRef.current?.undo(true),
    }),
    [],
  );

  // E2E hook: tests set window.__RAKO_TEST__ before load to drive the editor without pixel-dragging.
  useEffect(() => {
    const w = window as unknown as { __RAKO_TEST__?: boolean; __rakoEditor?: unknown };
    if (!w.__RAKO_TEST__) return;
    const handle = (ref as React.RefObject<EditorHandle>)?.current;
    w.__rakoEditor = handle;
    return () => {
      if (w.__rakoEditor === handle) delete w.__rakoEditor;
    };
  }, [ref]);

  return (
    <div ref={host} className={className} role="application" aria-label={ariaLabel ?? t('play.workspace')} />
  );
});
