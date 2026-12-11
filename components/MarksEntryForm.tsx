"use client";

import { useState } from "react";
import { useStudents } from "@/lib/studentContext";

type Message = { kind: "success" | "error"; text: string };

export function MarksEntryForm() {
  const { students, updateScore } = useStudents();
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [score, setScore] = useState("");
  const [message, setMessage] = useState<Message | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!studentId) {
      setMessage({ kind: "error", text: "Pick a student." });
      return;
    }

    const n = Number(score);
    if (
      !score.trim() ||
      !Number.isInteger(n) ||
      n < 0 ||
      n > 100
    ) {
      setMessage({
        kind: "error",
        text: "Score must be a number between 0 and 100.",
      });
      return;
    }

    updateScore(studentId, n);
    const student = students.find((s) => s.id === studentId);
    setMessage({
      kind: "success",
      text: `Saved ${n} for ${student?.name ?? "student"}.`,
    });
    setScore("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border rounded-lg p-4 space-y-3"
    >
      <h2 className="font-medium">Enter marks</h2>

      <div className="flex flex-col sm:flex-row gap-3">
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="border rounded-lg px-3 py-2 flex-1"
        >
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.className})
            </option>
          ))}
        </select>

        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={100}
          step={1}
          required
          placeholder="Score 0–100"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full sm:w-40"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700"
        >
          Save
        </button>
      </div>

      {message && (
        <p
          className={
            message.kind === "success" ? "text-green-700" : "text-red-700"
          }
        >
          {message.text}
        </p>
      )}
    </form>
  );
}