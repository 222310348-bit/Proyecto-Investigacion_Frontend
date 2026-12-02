import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from 'src/Components/MainLayout.jsx';
import ProtectedRoute from 'src/Components/ProtectedRoute.jsx';
import Proyectos from 'src/Pages/Proyectos.jsx';
import DetalleProyecto from 'src/Pages/DetalleProyecto.jsx';
import Login from 'src/Pages/Login.jsx';
import AdminLayout from 'src/Components/AdminLayout.jsx';
import AdminProyectos from 'src/Pages/AdminProyectos.jsx';
import AdminUsuarios from 'src/Pages/AdminUsuarios.jsx';
import AdminCargaMasiva from 'src/Pages/AdminCargaMasiva.jsx';

const AppRouter = () => {
    return (
        <BrowserRouter>
            <Routes>
                {/* Rutas públicas: cualquiera puede verlas sin iniciar sesión */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Proyectos />} />
                    <Route path="/proyecto/:id" element={<DetalleProyecto />} />
                </Route>
                <Route path="/login" element={<Login />} />

                {/* Rutas privadas: solo con sesión de administrador (token necesario) */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<AdminLayout />}>
                        <Route path="/admin" element={<AdminProyectos />} />
                        <Route path="/admin/carga-masiva" element={<AdminCargaMasiva />} />
                        <Route path="/admin/usuarios" element={<AdminUsuarios />} />
                    </Route>
                </Route>

                {/* Cualquier otra dirección regresa al catálogo */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;
