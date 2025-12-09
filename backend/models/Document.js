const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  filepath: { type: String, required: true },
  filesize: { type: Number, required: true }, // Size in bytes
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);