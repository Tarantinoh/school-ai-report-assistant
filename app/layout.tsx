import { ChatWidget } from "@/components/ChatWidget";
import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { StudentsProvider } from "@/lib/studentContext";

export const metadata: Metadata = {
  title: "School AI Report Assistant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <StudentsProvider>
          <Navbar />
          <main className="max-w-5xl mx-auto p-4">{children}</main>
          <ChatWidget />
        </StudentsProvider>
      </body>
    </html>
  );
}