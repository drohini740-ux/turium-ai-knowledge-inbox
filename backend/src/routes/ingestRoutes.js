
const express = require("express");
const router = express.Router();

const {
  createNote,
  ingestUrl
} = require("../controllers/ingestController");

// Save text note
router.post("/", createNote);

// Extract and save website content
router.post("/url", ingestUrl);

module.exports = router;
