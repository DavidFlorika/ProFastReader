# Essay/Paper Reader (ProFastReader)

Implements the technical specification for a web-based essay/paper reader with hierarchical, source-linked summaries. The project is split into a backend API (Express) and a frontend (React + Vite).

## Project layout
- `backend/`: Express API with URL/file processing, content extraction, and hierarchical summarization (OpenAI-enabled with fallback).
- `frontend/`: React UI with the specified input page and split-pane reader interface.
- `spec_clean.txt`: Extracted text from the provided PDF spec (for reference).

## Prerequisites
- Node.js 18+ (uses built-in `fetch`)
- npm or yarn
- Optional: `OPENAI_API_KEY` for real hierarchical summaries. Without it, the backend returns a deterministic fallback summary.

## Backend
1. Install deps:
   ```bash
   cd backend
   npm install
   ```
2. Run:
   ```bash
   # Dev (reloads with nodemon)
   npm run dev
   # or production-style
   npm start
   ```
3. Environment:
   - `OPENAI_API_KEY` (required for real summaries)
   - `PORT` (defaults to `3001`)
   - `OPENAI_MODEL` (defaults to `gpt-4o-mini`)

### API endpoints
- `POST /api/process-url` → `{ url }` JSON body. Validates URL accessibility, fetches content (HTML/PDF/DOCX/TXT), generates hierarchical summary, returns linked structure.
- `POST /api/process-file` → `multipart/form-data` with `file`. Accepts PDF/DOCX/TXT up to 10MB, processes similarly.
- `POST /api/process-text` → `{ text, title? }` JSON body. Directly summarizes pasted text.
- `GET /api/document/:id` → Retrieve processed document stored in-memory (no permanent storage per spec).

### Response shape (per spec)
```json
{
  "documentId": "uuid",
  "title": "Essay Title",
  "originalText": "Full text content...",
  "paragraphs": [
    { "id": 1, "text": "Paragraph content...", "startPosition": 0, "endPosition": 150 }
  ],
  "sentences": [
    { "id": 1, "text": "Sentence content.", "startPosition": 0, "endPosition": 42 }
  ],
  "summaries": {
    "hierarchical": [
      {
        "level": 1,
        "type": "thesis",
        "content": "Main thesis statement",
        "linkedSentences": [1, 2],
        "startPosition": 0,
        "endPosition": 150,
        "children": [
          { "level": 2, "type": "bigIdea", "content": "...", "linkedSentences": [1], "children": [] }
        ]
      }
    ]
  }
}
```

## Frontend
1. Install deps:
   ```bash
   cd frontend
   npm install
   ```
2. Run:
   ```bash
   npm run dev
   ```
   The dev server proxies `/api` to `http://localhost:3001` (configurable in `vite.config.js`).

### UI features (per spec)
- **Input page:** full-width URL input, drag-and-drop file upload, process button, loading indicator, and validation/error messaging.
- **Text paste:** textarea to paste raw essay/paper text and process immediately.
- **Reader page:** two-column layout (40% summary / 60% text), independent scroll, collapsible hierarchy with level labels, “Go to original” buttons, smooth scroll + yellow highlight for linked paragraphs, responsive mobile stacking.
- **Styling:** Light blue/white palette (`#E3F2FD`, `#FFFFFF`), accent highlight `#FFEB3B`, geometric cards, 4px radius buttons, typography via Space Grotesk.
- **Fallback data:** If the API call fails locally, the UI loads a mock document (`src/sampleData.js`) so the interface can still be exercised.

## Notes and next steps
- Mapping: summary nodes carry `linkedParagraphs` plus `startPosition`/`endPosition`; when the OpenAI response omits positions, the backend fills them from paragraph anchors.
- Privacy: documents are stored in-memory only; restart clears them. Add persistence only if requirements change.
- Extend tests/linting as desired (placeholders included in scripts).
