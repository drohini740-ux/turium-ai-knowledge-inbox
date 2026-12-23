
const db = require("../database/db");

const getAllItems = (req, res) => {
  try {
    const items = db.prepare(`
      SELECT *
      FROM items
      ORDER BY created_at DESC, id DESC
    `).all();

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });

  } catch (error) {
    console.error("Get items error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve items."
    });
  }
};

module.exports = { getAllItems };
