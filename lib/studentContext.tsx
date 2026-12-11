"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Student } from "./types";
import { sampleStudents } from "./sampleData";

type StudentsContextValue = {
  students: Student[];
  updateScore: (id: string, score: number | null) => void;
  updateComment: (id: string, comment: string) => void;
  addStudent: (name: string, className: string) => void; // <-- ADDED
  reset: () => void;
};

function isStudent(value: unknown): value is Student {
  if (typeof value !== "object" || value === null) return false;

  const student = value as Record<string, unknown>;
  return (
    typeof student.id === "string" &&
    student.id.length > 0 &&
    typeof student.name === "string" &&
    typeof student.className === "string" &&
    (student.score === null ||
      (typeof student.score === "number" &&
        Number.isInteger(student.score) &&
        student.score >= 0 &&
        student.score <= 100)) &&
    (student.comment === undefined || typeof student.comment === "string")
  );
}

const StudentsContext = createContext<StudentsContextValue | null>(null);

export function StudentsProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(sampleStudents);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("students");
    if (raw) {
      try {
        const saved: unknown = JSON.parse(raw);
        if (!Array.isArray(saved) || !saved.every(isStudent)) {
          throw new Error("Saved student data has an invalid format.");
        }
        setStudents(saved);
      } catch (error) {
        console.error(
          "Could not load saved student data; using sample data instead.",
          error
        );
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("students", JSON.stringify(students));
    }
  }, [students, hydrated]);

  const updateScore = (id: string, score: number | null) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, score } : s))
    );
  };

  const updateComment = (id: string, comment: string) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, comment } : s))
    );
  };

  // ---> THIS IS THE NEW FUNCTION YOU NEEDED <---
  const addStudent = (name: string, className: string) => {
    const newStudent: Student = {
      id: `s${Date.now()}`, // Quick unique ID
      name,
      className,
      score: null,
      comment: "",
    };
    setStudents((prev) => [...prev, newStudent]);
  };

  const reset = () => {
    setStudents(sampleStudents);
    localStorage.removeItem("students");
  };

  // ---> HERE IS WHERE THE PROVIDER VALUE GOES (At the very bottom) <---
  return (
    <StudentsContext.Provider
      value={{ students, updateScore, updateComment, addStudent, reset }}
    >
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents() {
  const ctx = useContext(StudentsContext);
  if (!ctx) throw new Error("useStudents must be used inside StudentsProvider");
  return ctx;
}