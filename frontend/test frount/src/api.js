import axios from 'axios';
const API = axios.create({
baseURL: import.meta.env.VITE_API_URL,
});
export const getItems = () => API.get('/');
export const createItem = (data) => API.post('/', data);
export const deleteItem = (id) => API.delete(`/${id}`);
export const updateItem = (id, data) => API.put(`/${id}`, data);
