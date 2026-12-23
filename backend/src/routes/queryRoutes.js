
const express = require("express");
const router = express.Router();

const {
  queryKnowledge
} = require("../controllers/queryController");

// POST /query
router.post("/", queryKnowledge);

module.exports = router;
