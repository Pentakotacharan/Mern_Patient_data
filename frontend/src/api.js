import axios from 'axios';

const API_URL = 'http://localhost:5000/documents';

export const uploadFile = (formData) => axios.post(`${API_URL}/upload`, formData);
export const getFiles = () => axios.get(API_URL);
export const deleteFile = (id) => axios.delete(`${API_URL}/${id}`);
export const downloadFile = (id, filename) => {
  axios.get(`${API_URL}/${id}`, { responseType: 'blob' })
    .then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    })
    .catch(err => console.error("Download error", err));
};