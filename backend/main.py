import json
import logging
from fastapi.responses import StreamingResponse
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator 

try:
    from .agent import (
        TEMPLATE_NOTICE,
        ask_assistant,
        draft_comment,
        draft_comment_stream,
    )
except ImportError:
    from agent import (
        TEMPLATE_NOTICE,
        ask_assistant,
        draft_comment,
        draft_comment_stream,
    )

logger = logging.getLogger(__name__)

app = FastAPI(title="School AI Report Assistant API")

# Allow the Next.js frontend (localhost:3000) to call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://school-ai-report-assistant.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CommentRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    class_name: str = Field(min_length=1, max_length=30)
    score: int | None = Field(default=None, ge=0, le=100)

    @field_validator("name", "class_name")
    @classmethod
    def normalize_text(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized or any(ord(char) < 32 for char in normalized):
            raise ValueError("Value must contain printable text.")
        return normalized


class CommentResponse(BaseModel):
    comment: str
    used_template: bool
    notice: str | None = None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/draft-comment", response_model=CommentResponse)
def draft(req: CommentRequest) -> CommentResponse:
    try:
        text, used_template = draft_comment(
            req.name, req.class_name, req.score
        )
    except Exception as e:
        logger.exception("AI comment generation failed.")
        raise HTTPException(
            status_code=502, detail="AI comment generation failed."
        ) from e
    return CommentResponse(
        comment=text,
        used_template=used_template,
        notice=TEMPLATE_NOTICE if used_template else None,
    )

@app.post("/draft-comment-stream")
async def draft_stream(req: CommentRequest):
    async def event_generator():
        try:
            comment, used_template = await draft_comment_stream(
                req.name, req.class_name, req.score
            )
            if used_template:
                yield f"data: {json.dumps({'notice': TEMPLATE_NOTICE})}\n\n"
            words = comment.split(" ")
            for index, word in enumerate(words):
                token = word if index == len(words) - 1 else f"{word} "
                yield f"data: {json.dumps({'token': token})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception:
            logger.exception("AI comment stream failed.")
            yield f"data: {json.dumps({'error': 'AI comment generation failed.'})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",   # stop proxies from buffering
        },
    )
    
class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    students_context: str = Field(max_length=10000)

    @field_validator("question")
    @classmethod
    def normalize_question(cls, value: str) -> str:
        normalized = value.strip()
        if not normalized:
            raise ValueError("Question must not be empty.")
        return normalized

class ChatResponse(BaseModel):
    answer: str

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest) -> ChatResponse:
    try:
        answer = ask_assistant(req.question, req.students_context)
    except Exception as e:
        logger.exception("AI chat generation failed.")
        raise HTTPException(
            status_code=502, detail="AI chat generation failed."
        ) from e
    return ChatResponse(answer=answer)