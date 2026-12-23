
const db = require("../database/db");
const cheerio = require("cheerio");
const net = require("net");

const {
  splitTextIntoChunks
} = require("../utils/textChunker");
const {
  generateEmbedding
} = require("../services/embeddingService");

const saveItemAndChunks = async ({
  title,
  content,
  sourceType,
  sourceUrl = null
}) => {

  // Split content into chunks
  const chunks = splitTextIntoChunks(content);

  // Generate embeddings for every chunk
  const chunkEmbeddings = [];

  for (const chunk of chunks) {
    const embedding = await generateEmbedding(chunk);

    chunkEmbeddings.push({
      chunk,
      embedding: JSON.stringify(embedding)
    });
  }

  // Save item and embeddings in one transaction
  const saveTransaction = db.transaction(() => {

    const result = db.prepare(`
      INSERT INTO items (title, content, source_type, source_url)
      VALUES (?, ?, ?, ?)
    `).run(title, content, sourceType, sourceUrl);

    const itemId = result.lastInsertRowid;

    const insertChunk = db.prepare(`
      INSERT INTO chunks (item_id, chunk_text, embedding)
      VALUES (?, ?, ?)
    `);

    for (const chunkData of chunkEmbeddings) {
      insertChunk.run(
        itemId,
        chunkData.chunk,
        chunkData.embedding
      );
    }

    const savedItem = db.prepare(`
      SELECT * FROM items WHERE id = ?
    `).get(itemId);

    return {
      item: savedItem,
      chunkCount: chunks.length
    };
  });

  return saveTransaction();
};

const createNote = async (req, res) => {
  try {

    const { title, content } = req.body;
    if (
      !content ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Note content is required."
      });
    }
    if (
      title !== undefined &&
      typeof title !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Title must be a string."
      });
    }
    const saved = await saveItemAndChunks({
  title: title?.trim() || "Untitled Note",
  content: content.trim(),
  sourceType: "note"
});

return res.status(201).json({
  success: true,
  message: "Note saved with embeddings successfully!",
  data: saved.item,
  chunkCount: saved.chunkCount
});

    
  } catch (error) {

    console.error("Create note error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save note."
    });
  }
};
const isPrivateHost = (hostname) => {

  const host = hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    return true;
  }

  const ipVersion = net.isIP(host);

  if (ipVersion === 4) {

    const parts = host.split(".").map(Number);

    return (
      parts[0] === 10 ||
      parts[0] === 127 ||
      parts[0] === 0 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 &&
        parts[1] >= 16 &&
        parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168)
    );
  }

  if (ipVersion === 6) {
    return (
      host === "::1" ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("fe80:")
    );
  }

  return false;
};
const ingestUrl = async (req, res) => {

  try {

    const { url } = req.body;
    if (
      !url ||
      typeof url !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Website URL is required."
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(url.trim());
    } catch {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid URL."
      });
    }
    if (
      !["http:", "https:"].includes(parsedUrl.protocol)
    ) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are supported."
      });
    }
    if (
      parsedUrl.username ||
      parsedUrl.password ||
      isPrivateHost(parsedUrl.hostname)
    ) {
      return res.status(400).json({
        success: false,
        message: "This URL is not allowed."
      });
    }
    const response = await fetch(parsedUrl.toString(), {
      signal: AbortSignal.timeout(15000),
      headers: {
        "User-Agent": "TuriumAI-KnowledgeInbox/1.0"
      }
    });

    if (!response.ok) {
      return res.status(400).json({
        success: false,
        message: `Website returned HTTP ${response.status}.`
      });
    }
    const contentType =
      response.headers.get("content-type") || "";

    if (
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml+xml")
    ) {
      return res.status(400).json({
        success: false,
        message: "The URL must point to an HTML webpage."
      });
    }
    const html = await response.text();

    if (html.length > 2 * 1024 * 1024) {
      return res.status(413).json({
        success: false,
        message: "Webpage is too large to process."
      });
    }
    const $ = cheerio.load(html);

    $(
      "script, style, noscript, iframe, svg, nav, footer, header"
    ).remove();
     const title = $("title").first().text().trim() ||
      $("h1").first().text().trim() ||
      parsedUrl.hostname;
    const extractedContent = $("body")
      .text()
      .replace(/\s+/g, " ")
      .trim();

    if (extractedContent.length < 50) {
      return res.status(400).json({
        success: false,
        message: "Not enough readable content found on this webpage."
      });
    }
  const saved = await saveItemAndChunks({
      title,
      content: extractedContent,
      sourceType: "url",
      sourceUrl: parsedUrl.toString()
    });

    return res.status(201).json({
      success: true,
      message: "Website content extracted and saved with embeddings!",
      data: saved.item,
      chunkCount: saved.chunkCount
    });

  } catch (error) {

    console.error("URL ingestion error:", error.message);

    const isTimeout = error.name === "TimeoutError";

    return res.status(isTimeout ? 504 : 500).json({
      success: false,
      message: isTimeout
        ? "Website request timed out."
        : "Unable to extract website content."
    });
  }
};
module.exports = {
  createNote,
  ingestUrl
};
