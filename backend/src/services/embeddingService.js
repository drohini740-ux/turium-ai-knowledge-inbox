
let embeddingPipeline = null;

const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";

// Load the embedding model only once
const getEmbeddingPipeline = async () => {
  if (!embeddingPipeline) {
    const { pipeline } = await import("@huggingface/transformers");

    embeddingPipeline = await pipeline(
      "feature-extraction",
      MODEL_NAME
    );
  }

  return embeddingPipeline;
};

// Generate numerical embedding for text
const generateEmbedding = async (text) => {
  if (!text || typeof text !== "string") {
    throw new Error("Valid text is required for embedding.");
  }

  const extractor = await getEmbeddingPipeline();

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true
  });

  return Array.from(output.data);
};

module.exports = {
  generateEmbedding
};
