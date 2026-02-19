import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";
import "@/index.css";
import App from "@/App";

// Configure axios to communicate with backend API
// In production, use relative URLs (same domain as frontend)
// In development, use the backend URL from environment or default to localhost
if (process.env.NODE_ENV === 'production') {
  // For production: don't set baseURL, use relative paths
  // This allows the browser to use the same domain as the frontend
  axios.defaults.baseURL = '';
} else {
  // For development: use explicit backend URL
  const backendURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5005';
  axios.defaults.baseURL = backendURL;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
