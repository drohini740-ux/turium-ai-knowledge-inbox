
const db = require("../database/db");
const { generateEmbedding } = require("./embeddingService");
const { cosineSimilarity } = require("../utils/cosineSimilarity");

const searchRelevantChunks = async (question, limit = 3) => {
  const questionEmbedding = await generateEmbedding(question);
  const storedChunks = db.prepare(`
    SELECT
      chunks.id AS chunk_id,
      chunks.item_id,
      chunks.chunk_text,
      chunks.embedding,
      items.title,
      items.source_type,
      items.source_url
    FROM chunks
    JOIN items ON chunks.item_id = items.id
    WHERE chunks.embedding IS NOT NULL
  `).all();

  // Calculate similarity scores
  const results = storedChunks.map((chunk) => {
    const storedEmbedding = JSON.parse(chunk.embedding);

    const similarity = cosineSimilarity(
      questionEmbedding,
      storedEmbedding
    );

    return {
      chunkId: chunk.chunk_id,
      itemId: chunk.item_id,
      title: chunk.title,
      sourceType: chunk.source_type,
      sourceUrl: chunk.source_url,
      content: chunk.chunk_text,
      similarity
    };
  });
  return results
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
};

module.exports = { searchRelevantChunks };
