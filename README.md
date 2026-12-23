# AI Knowledge Inbox

A full-stack application that allows users to save notes and web pages, process their content, and ask questions using AI-powered semantic search and Retrieval-Augmented Generation (RAG).

## Features

- Save text notes.
- Save web pages using their URLs.
- Extract webpage content on the backend.
- Split saved content into smaller chunks.
- Generate local text embeddings.
- Store notes, URLs, chunks, and embeddings in SQLite.
- Search saved knowledge using semantic similarity.
- Ask questions about saved content.
- Generate answers using a locally running LLM through Ollama.
- Display relevant source snippets with answers.
- Validate user input and handle backend errors.
- Log HTTP requests.

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- SQLite
- better-sqlite3
- Cheerio
- Morgan
- dotenv

### AI and Retrieval
- Hugging Face Transformers for local embeddings
- Ollama for local LLM inference
- Qwen 2.5 1.5B as the language model
- Cosine similarity for semantic search
- Retrieval-Augmented Generation (RAG)

## Application Architecture

The application follows a simple Retrieval-Augmented Generation workflow.

### 1. Content Ingestion

Users can save notes or submit webpage URLs.

- Notes are received by the backend.
- URLs are fetched and their readable content is extracted using Cheerio.
- The extracted text is divided into smaller chunks.

### 2. Embedding Generation

- Each content chunk is converted into a numerical embedding.
- Embeddings are generated locally using Hugging Face Transformers.
- The chunks and their embeddings are stored in SQLite.

### 3. Semantic Search

When a user asks a question:

- The question is converted into an embedding.
- The backend compares it with stored content embeddings.
- Cosine similarity is used to identify relevant chunks.
- Relevant content is selected for answer generation.

### 4. Answer Generation

- The question and retrieved content are sent to the local Qwen model through Ollama.
- The model generates an answer using the retrieved information.
- The backend returns the answer along with relevant source snippets.

## Requirements

Install the following before running the project:

- Node.js and npm
- Ollama
- Qwen 2.5 1.5B model

Download Ollama from: https://ollama.com/

Download the language model:

```bash
ollama pull qwen2.5:1.5b
```

Make sure Ollama is running before testing AI questions.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/drohini740-ux/turium-ai-knowledge-inbox.git
```

```bash
cd turium-ai-knowledge-inbox
```

### 2. Start the backend

Open a terminal:

```bash
cd backend
npm install
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

### 4. Start Ollama

Make sure Ollama is running and the model is available:

```bash
ollama run qwen2.5:1.5b
```

The application uses Ollama's local API for answer generation.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check backend status |
| GET | `/api/health` | Check backend and database connection |
| POST | `/ingest` | Save a text note |
| POST | `/ingest/url` | Extract and save webpage content |
| GET | `/items` | Retrieve saved items |
| POST | `/query` | Ask questions about saved knowledge |

## Example API Requests

### Save a Note

**POST** `/ingest`

```json
{
  "title": "React Notes",
  "content": "React is a JavaScript library used to build user interfaces."
}
```

### Ask a Question

**POST** `/query`

```json
{
  "question": "What is React?"
}
```

The query response includes the generated answer and relevant source information when matching content is available.

## Retrieval-Augmented Generation (RAG)

This project uses RAG to generate answers based on information saved by the user.

Instead of asking the language model to answer only from its general knowledge, the application first searches the user's saved content and retrieves relevant chunks.

Those chunks are then provided to the language model as context for generating an answer.

This helps keep answers grounded in the stored knowledge and allows the application to show supporting sources.

## Design Decisions and Trade-offs

- **SQLite:** Chosen because it is lightweight and easy to configure for an assessment project.
- **Local embeddings:** Avoids requiring a paid external embedding API.
- **Ollama:** Allows local language model execution without depending on a hosted LLM API.
- **Qwen 2.5 1.5B:** A relatively small model suitable for local testing on limited hardware.
- **Cosine similarity:** Provides a straightforward way to compare question and content embeddings.
- **Chunking:** Allows retrieval of relevant sections instead of passing entire documents to the language model.

## Current Limitations

- The application uses a local SQLite database and is intended for a small-scale demonstration.
- Retrieval quality depends on the quality of extracted content, chunking, and embeddings.
- The local language model may produce less detailed answers than larger hosted models.
- Webpage extraction may not work correctly for every website, especially pages that require JavaScript rendering or authentication.
- The current implementation does not include production-scale authentication, distributed processing, or a dedicated vector database.

## Potential Improvements

- Add user authentication and access control.
- Introduce a dedicated vector database for larger collections.
- Add background jobs for URL processing.
- Improve webpage extraction and document parsing.
- Add pagination and filtering for saved items.
- Add automated backend and frontend tests.
- Add deployment, monitoring, and production logging.
- Improve retrieval using metadata filtering and more advanced ranking.

## Repository

GitHub: https://github.com/drohini740-ux/turium-ai-knowledge-inbox
