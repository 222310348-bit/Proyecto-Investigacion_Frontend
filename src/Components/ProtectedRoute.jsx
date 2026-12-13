import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = () => {
    const { auth, cargando } = useContext(AuthContext);
    const token = localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    // Mientras se comprueba el token con el backend no mostramos nada
    if (cargando) {
        return null;
    }

    // Si el backend rechazó el token (expiró o no es válido), también va al login
    if (!auth.usuario) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
