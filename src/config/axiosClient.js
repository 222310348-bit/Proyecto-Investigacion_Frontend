import axios from 'axios';

const clienteAxios = axios.create({
    // URL de la API (Proyecto-Investigacion_Backend): .env en desarrollo, .env.production al compilar
    baseURL: import.meta.env.VITE_BACKEND_URL || '/api'
});

// Agrega el token de sesión a cada petición, en el formato que exige el backend
clienteAxios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default clienteAxios;
