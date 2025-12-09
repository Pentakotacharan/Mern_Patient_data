# Design Document: Patient Portal

## 1. Tech Stack Choices
**Q1. Frontend Framework:** I chose **React** because its component-based architecture makes it easy to manage state (like the list of files and upload status) and creates a responsive single-page application experience.

**Q2. Backend Framework:** I chose **Express.js (Node.js)**. It is lightweight, handles asynchronous I/O efficiently (perfect for file uploads), and integrates seamlessly with the JSON data format used by the frontend.

**Q3. Database:** I chose **MongoDB**. It is ideal for document metadata storage. Its flexible schema allows for easy expansion (e.g., adding "tags" or "doctor notes" later) without migration headaches. It fits the "MERN" ecosystem requested.

**Q4. Scaling for 1,000 Users:**
- **Storage:** Storing files locally in `uploads/` will fill up the server disk. I would migrate to cloud object storage like **AWS S3 or GCP**.
- **Database:** Index the `created_at` and `filename` fields for faster searching.
- **Load:** Implement pagination for the document list API so we don't fetch thousands of records at once.

## 2. Architecture Overview
[Frontend (React)] <--> [Backend API (Express)] <--> [Database (MongoDB)]
                                      |
                                      v
                               [Local Disk Storage (uploads/)]

**Flow:**
1. User selects file -> Frontend sends POST request with FormData.
2. Backend receives stream -> Multer saves file to `uploads/`.
3. Backend saves file metadata (path, name) to MongoDB.
4. Backend returns success response.

## 3. API Specification
| Endpoint | Method | Description | Sample Body/Response |
|----------|--------|-------------|----------------------|
| `/documents/upload` | POST | Upload PDF | Req: `multipart/form-data` <br> Res: `{ "message": "Success" }` |
| `/documents` | GET | List all files | Res: `[{ "id": "1", "filename": "report.pdf" }]` |
| `/documents/:id` | GET | Download file | Res: Binary Stream (File Blob) |
| `/documents/:id` | DELETE | Delete file | Res: `{ "message": "Deleted" }` |

## 4. Data Flow (Upload & Download)
**Upload:** User picks file > React calls POST API > Express (Multer) writes bytes to disk > MongoDB stores reference > Success.
**Download:** User clicks Download > React calls GET /:id > Express looks up path in DB > Express streams file from disk to client > Browser prompts save.

## 5. Assumptions
- Users are honest and will mostly upload valid PDFs (though backend validation is in place).
- The local server has write permissions for the `uploads/` folder.
- Single user environment (no authentication tokens implemented).