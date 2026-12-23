
const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 100;

const splitTextIntoChunks = (text) => {
  if (!text || typeof text !== "string") {
    return [];
  }

  const cleanText = text.replace(/\s+/g, " ").trim();

  if (!cleanText) {
    return [];
  }

  const chunks = [];
  let start = 0;

  while (start < cleanText.length) {
    let end = Math.min(start + CHUNK_SIZE, cleanText.length);

    // Avoid cutting words in the middle
    if (end < cleanText.length) {
      const lastSpace = cleanText.lastIndexOf(" ", end);

      if (lastSpace > start + CHUNK_SIZE / 2) {
        end = lastSpace;
      }
    }

    const chunk = cleanText.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end >= cleanText.length) {
      break;
    }

    start = end - CHUNK_OVERLAP;
  }

  return chunks;
};

module.exports = { splitTextIntoChunks };
