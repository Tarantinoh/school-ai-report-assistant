# School AI Report Assistant 🎓🤖
🔴 **[View the Live Demo Here](https://school-ai-report-assistant.vercel.app/)**

A full-stack, AI-powered school management dashboard designed for Ugandan secondary schools. This application allows teachers to track student marks, generate AI-drafted term report comments, and query a live AI assistant about school data.

## 🚀 Features
- **Analytics Dashboard:** Real-time class averages, AI-flagged at-risk students, and interactive charts.
- **Student Management:** Add students, input marks, and search/filter by class.
- **AI Report Generation (SSE):** Streams Llama-3 generated report comments character-by-character over Server-Sent Events. Teachers can edit the draft before saving.
- **Live AI Assistant:** A floating RAG (Retrieval-Augmented Generation) chatbot that answers questions based on the live student data (e.g., "Who is failing?").

## 🛠️ Tech Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend:** Python, FastAPI, LangChain, Groq (Llama-3-70b).
- **Architecture:** Context API for shared state, Server-Sent Events (SSE) for streaming, Prompt Engineering for AI guardrails.

## 💻 Running Locally

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv .venv
# On Windows: .\.venv\Scripts\Activate.ps1
# On Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
