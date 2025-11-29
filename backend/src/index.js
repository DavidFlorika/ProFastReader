import express from "express";
import multer from "multer";
import { load as loadHtml } from "cheerio";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import crypto from "crypto";
import { OpenAI } from "openai";

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB recommended limit
});

const documents = new Map();
const openai =
  process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim() !== ""
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

app.use(express.json({ limit: "2mb" }));
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

function validateUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function extractTextFromUrl(targetUrl) {
  if (!validateUrl(targetUrl)) {
    throw new Error("Invalid URL");
  }
  const resp = await fetch(targetUrl);
  if (!resp.ok) {
    throw new Error(`Unable to fetch URL (status ${resp.status})`);
  }
  const contentType = resp.headers.get("content-type") || "";
  const buffer = Buffer.from(await resp.arrayBuffer());

  if (contentType.includes("pdf") || targetUrl.endsWith(".pdf")) {
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (
    contentType.includes("msword") ||
    contentType.includes("officedocument") ||
    targetUrl.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  const text = buffer.toString("utf-8");
  if (contentType.includes("html") || /<html/i.test(text)) {
    const $ = loadHtml(text);
    return $("body").text();
  }
  return text;
}

async function extractTextFromFile(file) {
  const { mimetype, buffer, originalname } = file;
  if (mimetype.includes("pdf") || originalname.toLowerCase().endsWith(".pdf")) {
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }
  if (
    mimetype.includes("msword") ||
    mimetype.includes("officedocument") ||
    originalname.toLowerCase().endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  return buffer.toString("utf-8");
}

function segmentParagraphs(text) {
  const parts = text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let cursor = 0;
  const paragraphs = parts.map((p, idx) => {
    const start = text.indexOf(p, cursor);
    const end = start + p.length;
    cursor = end;
    return {
      id: idx + 1,
      text: p,
      startPosition: start,
      endPosition: end,
    };
  });
  return paragraphs;
}

function segmentSentences(text) {
  const sentences = [];
  const regex = /[^.!?]+[.!?]"?'?/g;
  let match;
  let idx = 0;
  while ((match = regex.exec(text)) !== null) {
    const raw = match[0].trim();
    if (!raw) continue;
    const start = match.index;
    const end = start + match[0].length;
    sentences.push({
      id: sentences.length + 1,
      text: raw,
      startPosition: start,
      endPosition: end,
    });
    idx = end;
  }
  // If nothing matched, fallback to whole text as one sentence
  if (sentences.length === 0 && text.trim()) {
    sentences.push({
      id: 1,
      text: text.trim(),
      startPosition: 0,
      endPosition: text.length,
    });
  }
  return sentences;
}

function fallbackHierarchy(paragraphs) {
  if (!paragraphs.length) return [];
  const thesisText = paragraphs[0].text || "Summary unavailable.";
  const chunkSize = Math.max(1, Math.ceil(paragraphs.length / 3));
  const groups = [];
  for (let i = 0; i < paragraphs.length; i += chunkSize) {
    groups.push(paragraphs.slice(i, i + chunkSize));
  }
  const children = groups.map((group, idx) => {
    const bigIdeaContent = group.map((p) => p.text).join(" ").slice(0, 240);
    return {
      level: 2,
      type: "bigIdea",
      content: bigIdeaContent,
      linkedParagraphs: group.map((p) => p.id),
      startPosition: group[0].startPosition,
      endPosition: group[group.length - 1].endPosition,
      children: group.map((p) => ({
        level: 3,
        type: "claim",
        content: p.text.slice(0, 180),
        linkedParagraphs: [p.id],
        startPosition: p.startPosition,
        endPosition: p.endPosition,
        children: [
          {
            level: 4,
            type: "point",
            content: p.text.slice(0, 180),
            linkedParagraphs: [p.id],
            startPosition: p.startPosition,
            endPosition: p.endPosition,
          },
        ],
      })),
    };
  });

  return [
    {
      level: 1,
      type: "thesis",
      content: thesisText,
      linkedParagraphs: paragraphs.map((p) => p.id),
      startPosition: paragraphs[0].startPosition,
      endPosition: paragraphs[paragraphs.length - 1].endPosition,
      children,
    },
  ];
}

async function generateHierarchy(originalText, paragraphs, sentences, title = "Document") {
  if (!openai) {
    return { title, hierarchical: fallbackHierarchy(sentences.length ? sentences : paragraphs) };
  }

  const prompt = `
You are a summarization system that must produce a 4-level hierarchical summary with links to paragraph numbers.
Return JSON ONLY with the structure:
{
  "title": "<document title or best guess>",
  "hierarchical": [
    {
      "level": 1,
      "type": "thesis",
      "content": "...",
      "linkedParagraphs": [numbers],
      "startPosition": <char index>,
      "endPosition": <char index>,
      "children": [
        {
          "level": 2,
          "type": "bigIdea",
          "content": "...",
          "linkedParagraphs": [numbers],
          "startPosition": <char index>,
          "endPosition": <char index>,
          "children": [
            {
              "level": 3,
              "type": "claim",
              "content": "...",
              "linkedParagraphs": [numbers],
              "startPosition": <char index>,
              "endPosition": <char index>,
              "children": [
                {
                  "level": 4,
                  "type": "point",
                  "content": "...",
                  "linkedParagraphs": [numbers],
                  "startPosition": <char index>,
                  "endPosition": <char index>
                }
              ]
            }
          ]
        }
      ]
    }
  ]
}
Rules:
- Level 1 and Level 2 content must be under 4 sentences (aim for 1-3).
- Level 3 (claim) and Level 4 (point) must each link to at least one paragraph id from the provided list (no empty linkedParagraphs).
- Do NOT collapse the whole article into a single bigIdea: create multiple bigIdeas when the text has multiple sections (typically 3-5 for essays with several paragraphs).
- Each bigIdea can contain multiple claims; each claim can contain multiple points when the text supports it.
- Ensure every paragraph id appears in at least one linkedParagraphs array somewhere in the hierarchy.
- Use the paragraph numbers provided. Keep summaries concise and factual.`;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "Produce a hierarchical linked summary. Only respond with valid JSON.",
      },
      {
        role: "user",
        content: `Sentences (with ids):\n${sentences
          .map((s) => `[${s.id}] ${s.text}`)
          .join("\n")}\n\nDocument length: ${originalText.length} characters.`,
      },
      { role: "user", content: prompt },
    ],
  });

  const parsed = JSON.parse(completion.choices[0].message.content);
  return {
    title: parsed.title || title,
    hierarchical: parsed.hierarchical || fallbackHierarchy(sentences),
  };
}

function normalizeHierarchy(nodes, sentences) {
  const byId = new Map(sentences.map((s) => [s.id, s]));
  const clampSentences = (text, max = 4) => {
    if (!text) return "";
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    return sentences.slice(0, max).join(" ");
  };

  const fill = (node) => {
    // Support both linkedParagraphs and linkedSentences; prefer linkedSentences
    const rawLinks = node.linkedSentences || node.linkedParagraphs || [];
    const normalizedLinks = Array.isArray(rawLinks)
      ? rawLinks.map((id) => Number(id)).filter((id) => byId.has(id))
      : [];
    node.linkedSentences =
      normalizedLinks.length > 0
        ? normalizedLinks
        : sentences[0]
          ? [sentences[0].id]
          : [];

    if (node.level === 1 || node.level === 2) {
      node.content = clampSentences(node.content, 4);
    }

    const anchor = byId.get(node.linkedSentences[0]);
    if (anchor) {
      if (typeof node.startPosition !== "number") {
        node.startPosition = anchor.startPosition;
      }
      if (typeof node.endPosition !== "number") {
        node.endPosition = anchor.endPosition;
      }
    } else {
      node.startPosition ??= 0;
      node.endPosition ??= 0;
    }
    if (node.children?.length) {
      node.children = node.children.map((child) => fill(child));
    }
    return node;
  };
  return nodes.map((n) => fill({ ...n }));
}

function buildDocumentPayload({ title, originalText, paragraphs, sentences, summaries }) {
  const documentId = crypto.randomUUID();
  const payload = {
    documentId,
    title: title || "Essay",
    originalText,
    paragraphs,
    sentences,
    summaries,
  };
  documents.set(documentId, payload);
  return payload;
}

function safeTrim(text) {
  if (!text) return "";
  return text.replace(/\s+/g, " ").trim();
}

async function processTextInput(rawText, title = "Document") {
  const originalText = safeTrim(rawText);
  if (!originalText) {
    throw new Error("No textual content could be extracted.");
  }
  const paragraphs = segmentParagraphs(originalText);
  const sentences = segmentSentences(originalText);
  const summaries = await generateHierarchy(originalText, paragraphs, sentences, title);
  const hierarchical = normalizeHierarchy(summaries.hierarchical, sentences);
  return buildDocumentPayload({
    title: summaries.title || title,
    originalText,
    paragraphs,
    sentences,
    summaries: { hierarchical },
  });
}

app.post("/api/process-url", async (req, res) => {
  try {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: "URL is required" });
    const text = await extractTextFromUrl(url);
    const payload = await processTextInput(text, url);
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || "Failed to process URL" });
  }
});

app.post("/api/process-text", async (req, res) => {
  try {
    const { text, title } = req.body || {};
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required" });
    }
    const payload = await processTextInput(text, title || "Pasted Text");
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || "Failed to process text" });
  }
});

app.post("/api/process-file", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "File is required" });
    const text = await extractTextFromFile(req.file);
    const payload = await processTextInput(text, req.file.originalname);
    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message || "Failed to process file" });
  }
});

app.get("/api/document/:id", (req, res) => {
  const doc = documents.get(req.params.id);
  if (!doc) return res.status(404).json({ error: "Document not found" });
  res.json(doc);
});

// Simple landing/health route
app.get("/", (req, res) => {
  res.type("text").send("Essay/Paper Reader backend is running. Use /api/process-url or /api/process-file.");
});

const port = process.env.PORT || 3001;
const host = process.env.HOST || "127.0.0.1";
app.listen(port, host, () => {
  console.log(`Essay/Paper Reader backend listening on ${host}:${port}`);
});
