import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = 'Bearer ' + t; return c; });
export const errMsg = e => e.response?.data?.message || 'Could not reach the server. Check your connection and try again.';
export const CATEGORIES = ['General', 'Science', 'History', 'Technology', 'Geography', 'Arts', 'Sports'];
export default api;
