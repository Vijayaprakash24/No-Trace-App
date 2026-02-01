const mongoose = require("mongoose");

const cleanupSchema = new mongoose.Schema({
  name: { type: String, unique: true },
  lastRun: Date,
  running: { type: Boolean, default: false }
});

module.exports = mongoose.model("cleanup", cleanupSchema);
