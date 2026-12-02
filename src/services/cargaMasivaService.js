import clienteAxios from '../config/axiosClient';

const enviarArchivo = async (ruta, archivo) => {
    const datos = new FormData();
    datos.append('archivo', archivo);
    const respuesta = await clienteAxios.post(ruta, datos);
    return respuesta.data;
};

// Carga masiva de proyectos desde la plantilla de Excel. Todas las rutas exigen sesión
const cargaMasivaService = {
    descargarPlantilla: async () => {
        const respuesta = await clienteAxios.get('/carga-masiva/plantilla', { responseType: 'blob' });
        return respuesta.data;
    },
    // Revisa el archivo sin guardar nada: devuelve { filas, resumen }
    validar: (archivo) => enviarArchivo('/carga-masiva/validar', archivo),
    // Vuelve a revisar y guarda todos los proyectos, o ninguno si hay errores
    importar: (archivo) => enviarArchivo('/carga-masiva/importar', archivo),
};

export default cargaMasivaService;
