
const express = require("express");
const cors = require("cors");
const db = require("./database/db");

const ingestRoutes = require("./routes/ingestRoutes");
const itemRoutes = require("./routes/itemRoutes");
const queryRoutes = require("./routes/queryRoutes");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/ingest", ingestRoutes);
app.use("/items", itemRoutes);
app.use("/query", queryRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Knowledge Inbox Backend is running!"
  });
});

app.get("/api/health", (req, res) => {
  try {
    const result = db.prepare("SELECT 1 AS status").get();

    res.status(200).json({
      success: true,
      message: "Database connection successful",
      database: result.status === 1 ? "Connected" : "Disconnected"
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
