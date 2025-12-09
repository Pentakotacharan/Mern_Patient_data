# Patient Portal - Full Stack Application

## Project Overview
This is a full-stack web application designed for a healthcare platform. [cite_start]It allows users (patients) to upload, view, download, and manage their medical documents (PDFs) via a clean web interface and a robust backend API[cite: 10, 100].

### Features
- **Upload:** Users can upload PDF documents with validation.
- **List:** View a list of all uploaded documents with metadata (filename, size, date).
- **Download:** Retrieve specific documents.
- **Delete:** Remove documents from the server and database.

### Tech Stack
- **Frontend:** React (Vite), Axios, CSS
- **Backend:** Node.js, Express.js, Multer
- **Database:** MongoDB
- **Architecture:** REST API

---

## How to Run Locally

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed and running locally on port 27017)

### Step 1: Clone the Repository
```bash
git clone <your-repo-link>
cd patient-portal