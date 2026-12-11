"use client";

import { useState } from "react";
import { useStudents } from "@/lib/studentContext";
import { streamComment } from "@/lib/api";
import { Bot, Save, Loader2 } from "lucide-react";

export default function ReportsPage() {
  const { students, updateComment } = useStudents();
  const [drafts, setDrafts] = useState<Record<string, { text: string; streaming: boolean; error?: string }>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  async function handleDraft(id: string, name: string, className: string, score: number | null) {
    setSavedId(null);
    setDrafts((prev) => ({ ...prev, [id]: { text: "", streaming: true } }));

    try {
      await streamComment(
        { name, class_name: className, score },
        (token) => {
          setDrafts((prev) => ({
            ...prev,
            [id]: { ...prev[id], text: (prev[id]?.text ?? "") + token },
          }));
        }
      );
      setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], streaming: false } }));
    } catch (err) {
      setDrafts((prev) => ({
        ...prev,
        [id]: { ...prev[id], streaming: false, error: err instanceof Error ? err.message : "Unknown error" },
      }));
    }
  }

  function handleSave(id: string) {
    const draftText = drafts[id]?.text;
    if (!draftText) return;
    
    // Save to our global Context (which saves to localStorage)
    updateComment(id, draftText);
    setSavedId(id);
    
    // Clear the "Saved!" message after 2 seconds
    setTimeout(() => setSavedId(null), 2000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">AI Term Reports</h1>
        <p className="text-gray-600 mt-1">
          Draft comments using AI. You can edit the text before saving it to the student's permanent record.
        </p>
      </div>

      <ul className="space-y-4">
        {students.map((s) => {
          const draft = drafts[s.id];
          
          // Show the saved comment if they haven't generated a new draft yet
          const displayText = draft ? draft.text : (s.comment || "");
          const isStreaming = draft?.streaming || false;
          const isSaved = savedId === s.id;

          return (
            <li key={s.id} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg text-gray-900">
                    {s.name} <span className="text-gray-400 text-sm font-normal ml-1">({s.className})</span>
                  </h3>
                  <p className="text-sm text-gray-500">
                    Score: {s.score === null ? "Not entered" : s.score}
                  </p>
                </div>
                
                <button
                  onClick={() => handleDraft(s.id, s.name, s.className, s.score)}
                  disabled={isStreaming}
                  className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isStreaming ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Drafting...</>
                  ) : (
                    <><Bot className="w-4 h-4" /> {displayText ? "Regenerate" : "Draft Comment"}</>
                  )}
                </button>
              </div>

              {draft?.error && (
                <p className="text-red-600 text-sm p-3 bg-red-50 rounded-lg">{draft.error}</p>
              )}

              {(displayText || isStreaming) && (
                <div className="space-y-3">
                  <textarea
                    value={displayText}
                    onChange={(e) => {
                      setDrafts((prev) => ({
                        ...prev,
                        [s.id]: { ...prev[s.id], text: e.target.value }
                      }));
                    }}
                    disabled={isStreaming}
                    className="w-full h-32 p-3 border rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none bg-gray-50 disabled:opacity-75"
                    placeholder="AI comment will stream here..."
                  />
                  
                  <div className="flex justify-end items-center gap-3">
                    {isSaved && <span className="text-green-600 text-sm font-medium">Saved successfully!</span>}
                    <button
                      onClick={() => handleSave(s.id)}
                      disabled={isStreaming || !displayText}
                      className="flex items-center gap-2 bg-gray-900 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50 transition-colors"
                    >
                      <Save className="w-4 h-4" /> Save to Report Card
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}