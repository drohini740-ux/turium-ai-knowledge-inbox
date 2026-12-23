
const {
  searchRelevantChunks
} = require("../services/semanticSearchService");

const {
  generateAnswer
} = require("../services/answerGenerationService");

const queryKnowledge = async (req, res) => {
  try {
    const { question } = req.body;

    // Validate question
    if (
      !question ||
      typeof question !== "string" ||
      !question.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid question."
      });
    }

    // Step 1: Retrieve relevant chunks from SQLite
    const results = await searchRelevantChunks(
      question.trim(),
      3
    );

    // Step 2: Generate answer using local Ollama LLM
    const response = await generateAnswer(
      question.trim(),
      results
    );

    // Step 3: Return answer and supporting sources
    return res.status(200).json({
      success: true,
      question: question.trim(),
      answer: response.answer,
      sourceCount: response.sources.length,
      sources: response.sources
    });

  } catch (error) {
    console.error("Query error:", error);

    const ollamaUnavailable =
      error.cause?.code === "ECONNREFUSED" ||
      error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      error.message.includes("Ollama request failed");

    return res.status(ollamaUnavailable ? 503 : 500).json({
      success: false,
      message: ollamaUnavailable
        ? "Local AI service is unavailable. Please check whether Ollama is running."
        : "Unable to process your question."
    });
  }
};

module.exports = { queryKnowledge };
