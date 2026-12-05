'use client';
import Editor, { loader, type OnMount, type BeforeMount } from '@monaco-editor/react';
import { useEffect, useRef } from 'react';
import type { Diagnostic } from '@efl/shared';

// Self-hosted Monaco (copied to /public/monaco by scripts/copy-monaco.mjs): no CDN at runtime.
loader.config({ paths: { vs: '/monaco/vs' } });

type Monaco = Parameters<BeforeMount>[0];
type EditorInstance = Parameters<OnMount>[0];

export interface CodeEditorProps {
  value: string;
  language: 'go' | 'rust' | 'typescript';
  nest: boolean;
  path: string;
  diagnostics: Diagnostic[];
  editableFile: string;
  readOnly?: boolean;
  onChange: (value: string) => void;
  onRun: () => void;
}

export default function CodeEditor({ value, language, nest, path, diagnostics, editableFile, readOnly, onChange, onRun }: CodeEditorProps) {
  const monacoRef = useRef<Monaco | null>(null);
  const editorRef = useRef<EditorInstance | null>(null);
  const runRef = useRef(onRun);
  runRef.current = onRun;

  const beforeMount: BeforeMount = monaco => {
    monacoRef.current = monaco;
    const ts = monaco.languages.typescript;
    ts.typescriptDefaults.setCompilerOptions({
      target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.NodeJs,
      strict: true, allowNonTsExtensions: true, experimentalDecorators: nest, emitDecoratorMetadata: nest,
      lib: ['es2023'],
    });
    // NestJS packages are not loaded into the browser, so semantic checks there would be noise.
    // The runner performs the authoritative strict type check and its diagnostics are shown as markers.
    ts.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: nest, noSyntaxValidation: false, diagnosticCodesToIgnore: nest ? [] : [2307] });
  };

  const onMount: OnMount = editor => {
    editorRef.current = editor;
    const monaco = monacoRef.current!;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
  };

  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editorRef.current?.getModel();
    if (!monaco || !model) return;
    monaco.editor.setModelMarkers(model, 'runner', diagnostics.filter(d => d.file === editableFile).map(d => ({
      startLineNumber: d.line, startColumn: d.column, endLineNumber: d.line, endColumn: model.getLineMaxColumn(Math.min(d.line, model.getLineCount())),
      message: d.message, severity: d.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning, source: 'compiler',
    })));
  }, [diagnostics, editableFile]);

  return (
    <Editor
      height="100%"
      theme="vs-dark"
      path={path}
      language={language}
      value={value}
      beforeMount={beforeMount}
      onMount={onMount}
      onChange={next => onChange(next ?? '')}
      loading={<div className="editor-loading">Loading editor…</div>}
      options={{
        fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false, automaticLayout: true,
        tabSize: language === 'go' ? 4 : language === 'rust' ? 4 : 2, insertSpaces: language !== 'go', detectIndentation: false,
        readOnly, renderWhitespace: language === 'go' ? 'boundary' : 'none', fixedOverflowWidgets: true, wordWrap: 'off',
      }}
    />
  );
}
