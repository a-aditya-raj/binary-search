import React from "react";
import Editor from "@monaco-editor/react";

export type CodeEditorLanguage =
  | "javascript"
  | "typescript"
  | "python"
  | "java"
  | "cpp";

interface CodeEditorProps {
  language: CodeEditorLanguage;
  code: string;
  onChange: (value: string) => void;
  theme?: "light" | "vs-dark";
}

const languageMap: Record<string, string> = {
  javascript: "javascript",
  typescript: "typescript",
  python: "python",
  java: "java",
  cpp: "cpp",
};

const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  code,
  onChange,
  theme = "vs-dark",
}) => {
  return (
    <div className="border rounded-md overflow-hidden">
      <Editor
        height="60vh"
        language={languageMap[language] || "javascript"}
        theme={theme}
        value={code}
        onChange={(value) => onChange(value || "")}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default CodeEditor;
