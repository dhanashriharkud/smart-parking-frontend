import axios from 'axios';

const api = axios.create({
    baseURL: 'https://smart-parking-backend-ixy4.onrender.com/api',
});

export default api;
