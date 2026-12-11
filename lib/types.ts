export type Student = {
  id: string;
  name: string;
  className: string;    // "S1", "S2"
  score: number | null; // null = not entered yet
  comment?: string; // <-- ADD THIS
};

