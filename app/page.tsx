"use client";

import Link from "next/link";
import { useStudents } from "@/lib/studentContext";
import { AlertTriangle, TrendingUp, Users, CheckCircle } from "lucide-react";

export default function DashboardPage() {
  const { students } = useStudents();

  const scored = students.filter((s) => s.score !== null);
  const average = scored.length
    ? Math.round(scored.reduce((sum, s) => sum + (s.score as number), 0) / scored.length)
    : 0;

  // Find students at risk (score < 50)
  const atRisk = scored.filter((s) => (s.score as number) < 50);
  // Find top performers
  const topPerformers = scored.filter((s) => (s.score as number) >= 80).length;

  // Calculate class averages for the chart
  const classes = Array.from(new Set(students.map((s) => s.className))).sort();
  const classAverages = classes.map((cls) => {
    const clsScored = scored.filter((s) => s.className === cls);
    const avg = clsScored.length
      ? Math.round(clsScored.reduce((sum, s) => sum + (s.score as number), 0) / clsScored.length)
      : 0;
    return { cls, avg };
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">School Overview</h1>
        <span className="text-sm text-gray-500">Term 2, 2024</span>
      </div>

      {/* AI Insight Banner */}
      {atRisk.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-semibold text-amber-900">AI Flag: Attention Needed</h3>
            <p className="text-amber-800 text-sm mt-1">
              {atRisk.length} student{atRisk.length > 1 ? 's' : ''} scored below 50 this term. 
              We recommend reviewing their report comments before publishing.
            </p>
          </div>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Students</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{students.length}</p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg"><Users className="w-5 h-5 text-blue-600" /></div>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Average Score</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{average}%</p>
            </div>
            <div className="p-2 bg-green-50 rounded-lg"><TrendingUp className="w-5 h-5 text-green-600" /></div>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Top Performers</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{topPerformers}</p>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg"><CheckCircle className="w-5 h-5 text-purple-600" /></div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {/* Class Performance Chart */}
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Performance by Class</h2>
          <div className="space-y-4">
            {classAverages.map(({ cls, avg }) => (
              <div key={cls}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{cls}</span>
                  <span className="text-gray-500">{avg}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${avg >= 75 ? 'bg-green-500' : avg >= 50 ? 'bg-blue-500' : 'bg-red-500'}`}
                    style={{ width: `${avg}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white border rounded-xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <Link href="/student" className="block p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors text-sm font-medium text-gray-700 hover:text-blue-700">
              ➕ Add new student or update marks
            </Link>
            <Link href="/reports" className="block p-3 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors text-sm font-medium text-gray-700 hover:text-blue-700">
              🤖 Generate AI term reports
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}