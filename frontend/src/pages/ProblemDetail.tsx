import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import CodeEditor from "../components/editor/CodeEditor";
import api from "../services/api";
import { ProgrammingLanguage, Problem } from "../types";

const ProblemDetail: React.FC = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [language, setLanguage] = useState<ProgrammingLanguage>(
    ProgrammingLanguage.JAVASCRIPT
  );
  const [code, setCode] = useState<string>("// Start coding here\n");
  const [output, setOutput] = useState<string>("");

  useEffect(() => {
    const fetchProblem = async () => {
      if (!id) return;
      setLoading(true);
      setError("");
      try {
        const prob = await api.getProblem(id as string);
        if (prob) setProblem(prob as Problem);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load problem");
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [id]);

  const defaultTemplates: Record<ProgrammingLanguage, string> = useMemo(
    () => ({
      [ProgrammingLanguage.JAVASCRIPT]:
        "function solve() {\n  // TODO: write your code here\n\n\tconsole.log('Hello');\n}",
      [ProgrammingLanguage.TYPESCRIPT]:
        "function solve(): void {\n  // TODO: write your code here\n\n\tconsole.log('Hello');\n}",
      [ProgrammingLanguage.PYTHON]:
        "def solve():\n\t# TODO: write your code here\n\tprint('Hello')",
      [ProgrammingLanguage.JAVA]:
        'public class Solution {\n  public static void main(String[] args) {\n    System.out.println("Hello");\n  }\n}',
      [ProgrammingLanguage.CPP]:
        '#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n\tcout<<"Hello";\n}',
    }),
    []
  );

  useEffect(() => {
    setCode(defaultTemplates[language] || code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const runCode = async () => {
    try {
      const res = await api.executeCode(language, code);
      const data = res?.data;
      if (data?.systemError) setOutput(`System error: ${data.systemError}`);
      else if (data?.stderr) setOutput(data.stderr);
      else setOutput(data?.stdout || "");
    } catch (e: any) {
      setOutput(e?.response?.data?.message || "Execution failed");
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      {loading ? (
        <p className="text-gray-600">Loading problem...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <>
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {problem?.title}
            </h1>
            <p className="text-gray-700 whitespace-pre-line">
              {problem?.description || "Problem description unavailable."}
            </p>
          </div>

          <div className="mb-4 flex items-center gap-3">
            <label className="text-sm text-gray-600">Language</label>
            <select
              className="border rounded-md px-2 py-1"
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as ProgrammingLanguage)
              }
            >
              {Object.values(ProgrammingLanguage).map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <button
              onClick={runCode}
              className="ml-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm"
            >
              Run
            </button>
          </div>

          <CodeEditor
            language={language as any}
            code={code}
            onChange={setCode}
          />

          <div className="mt-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Output</h3>
            <pre className="bg-gray-900 text-gray-100 p-3 rounded-md text-sm min-h-[100px]">
              {output}
            </pre>
          </div>
        </>
      )}
    </div>
  );
};

export default ProblemDetail;
