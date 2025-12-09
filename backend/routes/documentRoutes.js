const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');

// Configure Multer for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/';
    // Create folder if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Unique filename to prevent overwrites
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// File Validation: PDF Only [cite: 27]
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const upload = multer({ storage, fileFilter });

// POST /documents/upload - Upload a PDF
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please upload a PDF file' });

    const newDoc = new Document({
      filename: req.file.originalname,
      filepath: req.file.path,
      filesize: req.file.size
    });

    await newDoc.save();
    res.status(201).json({ message: 'File uploaded successfully', document: newDoc });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /documents - List all documents
router.get('/', async (req, res) => {
  try {
    const documents = await Document.find().sort({ createdAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// GET /documents/:id - Download a file
router.get('/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'File not found' });

    res.download(doc.filepath, doc.filename);
  } catch (error) {
    res.status(500).json({ error: 'Download failed' });
  }
});

// DELETE /documents/:id - Delete a file
router.delete('/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'File not found' });

    // Remove file from local storage
    fs.unlink(doc.filepath, async (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Failed to delete file from server' });
      }
      // Remove metadata from DB
      await Document.findByIdAndDelete(req.params.id);
      res.json({ message: 'File deleted successfully' });
    });
  } catch (error) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;