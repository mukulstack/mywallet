import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// ✅ Attach token
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');

  if (token) {
    req.headers.Authorization = token;
  }

  return req;
});

// ✅ Global error handling
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response) {
      // Server responded with error
      const msg = err.response.data?.msg || err.response.data?.error;

      if (err.response.status === 401) {
        alert("Session expired. Please login again.");
        localStorage.removeItem('token');
        window.location.href = '/';
      } else {
        alert(msg || "Something went wrong");
      }
    } else {
      alert("Network error");
    }

    return Promise.reject(err);
  }
);

export default API;