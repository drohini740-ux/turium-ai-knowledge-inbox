
const STOP_WORDS = new Set([
  "what", "is", "are", "the", "a", "an",
  "and", "or", "how", "why", "when", "where",
  "for", "to", "of", "in", "on", "it", "does",
  "do", "can", "used"
]);

const generateAnswer = (question, searchResults) => {

  if (!searchResults || searchResults.length === 0) {
    return {
      answer: "I couldn't find relevant information in your saved knowledge.",
      sources: []
    };
  }

  const bestMatch = searchResults[0];

  // Check minimum relevance
  if (bestMatch.similarity < 0.30) {
    return {
      answer: "I couldn't find sufficiently relevant information in your saved knowledge.",
      sources: []
    };
  }

  // Extract meaningful question keywords
  const keywords = question
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(word => word.length > 1 && !STOP_WORDS.has(word));

  // Divide retrieved content into sentences
  const sentences = bestMatch.content
    .match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];

  // Rank sentences based on keyword matches
  const relevantSentences = sentences
    .map(sentence => {
      const text = sentence.trim().toLowerCase();

      const score = keywords.reduce((total, keyword) => {
        return total + (
          new RegExp(`\\b${keyword}\\b`, "i").test(text) ? 1 : 0
        );
      }, 0);

      return { sentence: sentence.trim(), score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const answer = relevantSentences.length > 0
    ? relevantSentences.map(item => item.sentence).join(" ")
    : bestMatch.content;

  const sources = searchResults.map(result => ({
    itemId: result.itemId,
    title: result.title,
    sourceType: result.sourceType,
    sourceUrl: result.sourceUrl,
    similarity: result.similarity,
    snippet: result.content
  }));

  return {
    answer,
    sources
  };
};

module.exports = { generateAnswer };
