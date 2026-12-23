
const generateAnswer = async (question, searchResults) => {
  const relevantResults = (searchResults || [])
   .filter(result => result.similarity >= 0.45);

  if (relevantResults.length === 0) {
    return {
      answer: "I couldn't find relevant information in your saved knowledge.",
      sources: []
    };
  }

  const context = relevantResults.map((result, index) => {
    return `
Source ${index + 1}: ${result.title}
Content: ${result.content}
`;
  }).join("\n");

  const prompt = `
You are a helpful AI knowledge assistant.

Answer the user's question using ONLY the provided context.

Instructions:
1. Give a clear and simple answer.
2. Do not invent information.
3. If the context does not contain the answer, say so.
4. Cite the sources using [1], [2], etc.
5. Keep the answer concise.

Context:
${context}

Question:
${question}

Answer:
`;

  try {
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen2.5:1.5b",
        messages: [
          {
            role: "user",
            content: prompt
          }
        ],
        stream: false
      }),
      signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {
      throw new Error(`Ollama returned status ${response.status}`);
    }

    const result = await response.json();
    const answer = result.message?.content?.trim();

    if (!answer) {
      throw new Error("Ollama returned an empty answer.");
    }

    const sources = relevantResults.map(result => ({
      itemId: result.itemId,
      title: result.title,
      sourceType: result.sourceType,
      sourceUrl: result.sourceUrl,
      snippet: result.content,
      similarity: result.similarity
    }));

    return {
      answer,
      sources
    };

  } catch (error) {
    console.error("LLM generation error:", error.message);

    throw new Error("Ollama request failed", {
      cause: error
    });
  }
};

module.exports = { generateAnswer };
