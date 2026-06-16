import axios from 'axios';

const api = axios.create({
    baseURL:'http://10.87.169.88:3000'
});

export default api;