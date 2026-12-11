"use client";

import { Student } from "@/lib/types";

export function StudentTable({ students }: { students: Student[] }) {
  if (students.length === 0) {
    return (
      <p className="text-gray-500 text-sm">No students match your search.</p>
    );
  }

  return (
    <div className="overflow-x-auto border rounded-lg bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Class</th>
            <th className="px-4 py-2">Score</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="px-4 py-2">{s.name}</td>
              <td className="px-4 py-2">{s.className}</td>
              <td className="px-4 py-2">
                {s.score === null ? (
                  <span className="text-gray-400">not entered</span>
                ) : (
                  s.score
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}