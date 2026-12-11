"use client";

import { useState } from "react";
import { useStudents } from "@/lib/studentContext";
import { MarksEntryForm } from "@/components/MarksEntryForm";
import { StudentTable } from "@/components/studentTable";
import { UserPlus } from "lucide-react";

export default function StudentsPage() {
  const { students, addStudent } = useStudents();
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  
  // New student state
  const [newName, setNewName] = useState("");
  const [newClass, setNewClass] = useState("S1");
  const [newNameError, setNewNameError] = useState("");

  const classes = Array.from(new Set(students.map((s) => s.className))).sort();

  const filtered = students.filter((s) => {
    const matchesQuery = s.name.toLowerCase().includes(query.toLowerCase());
    const matchesClass = classFilter === "all" || s.className === classFilter;
    return matchesQuery && matchesClass;
  });

  function handleAddStudent(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setNewNameError("Enter a student name.");
      return;
    }

    addStudent(name, newClass);
    setNewName("");
    setNewNameError("");
    setQuery("");
    setClassFilter("all");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Students</h1>

      {/* Add Student Form */}
      <form onSubmit={handleAddStudent} className="bg-white border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
          <input
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (e.target.value.trim()) setNewNameError("");
            }}
            placeholder="e.g. John Doe"
            required
            maxLength={120}
            aria-invalid={Boolean(newNameError)}
            aria-describedby={newNameError ? "student-name-error" : undefined}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          {newNameError && (
            <p id="student-name-error" role="alert" className="mt-1 text-sm text-red-600">
              {newNameError}
            </p>
          )}
        </div>
        <div className="w-full sm:w-32">
          <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
          <select
            value={newClass}
            onChange={(e) => setNewClass(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="S1">S1</option>
            <option value="S2">S2</option>
            <option value="S3">S3</option>
            <option value="S4">S4</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700 flex items-center gap-2 h-[42px] font-medium transition-colors"
        >
          <UserPlus className="w-4 h-4" /> Add Student
        </button>
      </form>

      <MarksEntryForm />

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          placeholder="Search by name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border rounded-lg px-3 py-2 flex-1 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">All classes</option>
          {classes.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <StudentTable students={filtered} />
    </div>
  );
}