# Turium AI – Knowledge Inbox

## Project Overview

Turium AI Knowledge Inbox is a full-stack application that allows users to save notes, import website content, and ask questions based on their saved knowledge.

The application uses text embeddings and semantic search to retrieve relevant information from saved content.

The system can generate answers from retrieved knowledge without requiring an external LLM API key.

## Features

- Save text notes.
- Import content from website URLs.
- Extract readable webpage content using Cheerio.
- Split content into smaller text chunks.
- Generate text embeddings.
- Store notes, chunks, and embeddings in SQLite.
- Perform semantic search using cosine similarity.
- Ask questions based on saved knowledge.
- Display answers with supporting source information.
- View and refresh saved items.
- Validate user input and handle API errors.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML
- CSS

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- SQLite
- better-sqlite3

### Other Libraries
- Cheerio – Website content extraction
- CORS – Cross-origin resource sharing
- dotenv – Environment configuration

## Project Structure

```text
turium-ai-knowledge-inbox/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Application Workflow

1. User saves a note or imports a website.
2. Backend extracts and processes the content.
3. Content is divided into smaller chunks.
4. Embeddings are generated for each chunk.
5. Original content and embeddings are stored in SQLite.
6. User submits a question.
7. The system generates an embedding for the question.
8. Cosine similarity compares the question embedding with stored embeddings.
9. Relevant chunks are retrieved.
10. The application displays an answer and its supporting sources.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend status |
| GET | `/api/health` | Database health check |
| POST | `/ingest` | Save a text note |
| POST | `/ingest/url` | Import website content |
| GET | `/items` | Retrieve saved items |
| POST | `/query` | Search knowledge and generate an answer |

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL provided by Vite, usually:

http://localhost:5173

Backend runs on:

http://localhost:4000

## Semantic Search

The application uses embeddings to represent text as numerical vectors.

Cosine similarity measures how closely the question embedding matches the stored content embeddings.

The most relevant chunks are selected and used to construct an answer with source references.

## LLM Integration

The current implementation does not require an external LLM API key.

It uses a local answer-generation approach based on retrieved content.

This keeps the application functional without depending on paid external AI services.

## Future Improvements

- Integrate an LLM for more natural answers.
- Add user authentication.
- Support PDF and document uploads.
- Improve semantic search ranking.
- Add pagination and content management.
- Add automated tests.
- Improve security and production deployment.

## Author

Full Stack Developer Assessment Project – Turium AI Knowledge Inbox