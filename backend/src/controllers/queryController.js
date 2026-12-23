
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

    // Step 1: Search relevant knowledge
    const results = await searchRelevantChunks(
      question.trim(),
      3
    );

    // Step 2: Generate answer from retrieved content
    const response = generateAnswer(
      question.trim(),
      results
    );

    // Step 3: Return answer and sources
    return res.status(200).json({
      success: true,
      question: question.trim(),
      answer: response.answer,
      sourceCount: response.sources.length,
      sources: response.sources
    });

  } catch (error) {
    console.error("Query error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your question."
    });
  }
};

module.exports = { queryKnowledge };
