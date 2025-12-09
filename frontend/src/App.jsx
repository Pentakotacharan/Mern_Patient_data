import React, { useEffect, useState, useRef } from "react";
import {
  uploadFile,
  getFiles,
  deleteFile,
  downloadFile,
} from "./api";
import { UploadCloud, FileText, Trash2, Download, X, Check } from "lucide-react";

// NOTE: This component uses Tailwind CSS for styling and lucide-react for icons.
// Make sure Tailwind is set up in your project (or convert classes to your CSS system).

export default function PatientPortalUI() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [status, setStatus] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // id to delete
  const fileInputRef = useRef(null);
  const dropRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const { data } = await getFiles();
      setDocuments(data || []);
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Could not load documents." });
    } finally {
      setLoading(false);
    }
  };

  // Drag & Drop handlers
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;

    const handleDragOver = (e) => {
      e.preventDefault();
      el.classList.add("ring-2", "ring-blue-300");
    };

    const handleDragLeave = () => {
      el.classList.remove("ring-2", "ring-blue-300");
    };

    const handleDrop = (e) => {
      e.preventDefault();
      el.classList.remove("ring-2", "ring-blue-300");
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) setFile(dropped);
    };

    el.addEventListener("dragover", handleDragOver);
    el.addEventListener("dragleave", handleDragLeave);
    el.addEventListener("drop", handleDrop);

    return () => {
      el.removeEventListener("dragover", handleDragOver);
      el.removeEventListener("dragleave", handleDragLeave);
      el.removeEventListener("drop", handleDrop);
    };
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async (e) => {
    e?.preventDefault();
    if (!file) return;

    if (file.type !== "application/pdf") {
      setStatus({ type: "error", text: "Only PDF files are allowed." });
      return;
    }

    setLoading(true);
    setStatus({ type: "", text: "" });

    try {
      const formData = new FormData();
      formData.append("file", file);
      await uploadFile(formData);
      setStatus({ type: "success", text: "Upload successful!" });
      clearFile();
      await fetchDocuments();
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Upload failed. Try again." });
    } finally {
      setLoading(false);
    }
  };

  const confirmAndDelete = (id) => {
    setConfirmDelete(id);
  };

  const handleDelete = async (id) => {
    setLoading(true);
    try {
      await deleteFile(id);
      setStatus({ type: "success", text: "Deleted successfully." });
      setConfirmDelete(null);
      fetchDocuments();
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", text: "Delete failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-pink-500 text-white p-2 rounded-lg shadow-md">
              <FileText size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">Patient Portal</h1>
              <p className="text-sm text-gray-500">Securely upload and manage patient documents.</p>
            </div>
          </div>

          <div>
            <button
              onClick={fetchDocuments}
              className="inline-flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm text-sm hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>
        </header>

        {/* Upload Card */}
        <section className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-start gap-6">
            <div className="flex-1">
              <h2 className="text-lg font-medium text-gray-800">Upload Document</h2>
              <p className="text-sm text-gray-500 mt-1">Only PDF files are accepted. Drag & drop or click to browse.</p>

              <form onSubmit={handleUpload} className="mt-4">
                <div
                  ref={dropRef}
                  className="mt-3 flex items-center justify-between gap-4 border-2 border-dashed border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-100 rounded-md">
                      <UploadCloud size={28} />
                    </div>

                    <div className="text-sm text-gray-600">
                      {file ? (
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-medium">{file.name}</p>
                            <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
                          </div>
                          <button type="button" onClick={(e) => { e.stopPropagation(); clearFile(); }} className="text-xs px-3 py-1 border rounded-md">Clear</button>
                        </div>
                      ) : (
                        <div>
                          <p className="font-medium">Drop file here or click to upload</p>
                          <p className="text-xs">Accepted: .pdf</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      id="fileInput"
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <button
                      type="submit"
                      onClick={(e) => e.stopPropagation()}
                      disabled={!file || loading}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg shadow-sm text-sm font-medium ${!file ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}
                    >
                      {loading ? "Processing..." : "Upload"}
                    </button>
                  </div>
                </div>
              </form>

              {/* Status */}
              {status.text && (
                <div className={`mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-md ${status.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                  {status.type === "success" ? <Check size={16} /> : <X size={16} />}
                  <span className="text-sm">{status.text}</span>
                </div>
              )}
            </div>

            {/* Quick tips */}
            <aside className="w-56 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-700">Tips</h3>
              <ul className="mt-2 text-xs text-gray-500 space-y-2">
                <li>• Upload clear scanned PDFs.</li>
                <li>• Use descriptive filenames (eg. discharge_summary.pdf)</li>
                <li>• Files are securely stored and can be downloaded anytime.</li>
              </ul>
            </aside>
          </div>
        </section>

        {/* Documents List */}
        <section className="bg-white rounded-2xl shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-800">My Documents</h2>
            <p className="text-sm text-gray-500">{documents.length} documents</p>
          </div>

          {loading ? (
            <div className="py-10 text-center text-gray-400">Loading...</div>
          ) : documents.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <p>No documents uploaded yet.</p>
              <p className="text-sm mt-2">Upload your first PDF using the panel above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {documents.map((doc) => (
                <div key={doc._id} className="flex items-center justify-between gap-4 p-4 border rounded-lg shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-md flex items-center justify-center">
                      <FileText size={20} className="text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{doc.filename}</p>
                      <p className="text-xs text-gray-400">{(doc.filesize / 1024).toFixed(2)} KB • {new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadFile(doc._id, doc.filename)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm border rounded-md hover:bg-gray-50"
                    >
                      <Download size={16} />
                      Download
                    </button>

                    <button
                      onClick={() => confirmAndDelete(doc._id)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-600 border border-red-100 rounded-md hover:bg-red-100"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Delete Confirmation Modal */}
        {confirmDelete && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold">Confirm Delete</h3>
              <p className="text-sm text-gray-500 mt-2">Are you sure you want to delete this document? This action cannot be undone.</p>

              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 rounded-md border">Cancel</button>
                <button onClick={() => handleDelete(confirmDelete)} className="px-4 py-2 rounded-md bg-red-600 text-white">Delete</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
