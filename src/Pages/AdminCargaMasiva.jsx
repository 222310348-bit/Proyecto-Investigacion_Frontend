import { useCallback, useContext, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import cargaMasivaService from '../services/cargaMasivaService';
import Aviso from '../Components/Aviso';
import Icono from '../Components/Icono';
import RevisionCarga from '../Components/RevisionCarga';

const TAMANO_MAXIMO = 2 * 1024 * 1024;
const NOMBRE_PLANTILLA = 'plantilla_carga_proyectos.xlsx';
const TIPO_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const CLASE_BOTON_PRIMARIO = 'inline-flex items-center justify-center gap-space-xs px-space-md py-space-sm bg-primary-container hover:bg-primary text-on-primary font-label-md text-label-md rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed';
const CLASE_BOTON_SECUNDARIO = 'inline-flex items-center justify-center gap-space-xs px-space-md py-space-sm bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md rounded-lg transition-colors disabled:opacity-50';

const textoProyectos = (cantidad) => `${cantidad} ${cantidad === 1 ? 'proyecto' : 'proyectos'}`;

// Carga masiva: descargar la plantilla, subir el archivo lleno, revisar cada fila y confirmar
const AdminCargaMasiva = () => {
    const { cerrarSesion } = useContext(AuthContext);
    const navigate = useNavigate();
    const entradaArchivo = useRef(null);
    const [archivo, setArchivo] = useState(null);
    const [analisis, setAnalisis] = useState(null);
    // '' (en espera), 'descargando', 'revisando' o 'guardando'
    const [proceso, setProceso] = useState('');
    const [arrastrando, setArrastrando] = useState(false);
    const [aviso, setAviso] = useState(null);

    const ocupado = proceso !== '';
    const conErrores = analisis?.resumen.conErrores > 0;

    const salir = useCallback(() => {
        cerrarSesion();
        navigate('/login');
    }, [cerrarSesion, navigate]);

    const mostrarError = (err, mensaje) => {
        if (err.response?.status === 401) {
            salir();
            return;
        }
        setAviso({ tipo: 'error', titulo: 'Error', mensaje: err.response?.data?.mensaje || mensaje });
    };

    const reiniciar = () => {
        setArchivo(null);
        setAnalisis(null);
    };

    const descargarPlantilla = async () => {
        setProceso('descargando');
        try {
            const datos = await cargaMasivaService.descargarPlantilla();
            const url = URL.createObjectURL(new Blob([datos], { type: TIPO_XLSX }));
            const enlace = document.createElement('a');
            enlace.href = url;
            enlace.download = NOMBRE_PLANTILLA;
            enlace.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            mostrarError(err, 'No se pudo descargar la plantilla.');
        } finally {
            setProceso('');
        }
    };

    const revisarArchivo = async (seleccionado) => {
        if (!seleccionado) return;
        setAviso(null);
        if (!/\.xlsx$/i.test(seleccionado.name)) {
            setAviso({ tipo: 'error', titulo: 'Archivo no válido', mensaje: 'Selecciona un libro de Excel con extensión .xlsx.' });
            return;
        }
        if (seleccionado.size > TAMANO_MAXIMO) {
            setAviso({ tipo: 'error', titulo: 'Archivo muy grande', mensaje: 'El archivo supera el límite de 2 MB.' });
            return;
        }

        setArchivo(seleccionado);
        setAnalisis(null);
        setProceso('revisando');
        try {
            setAnalisis(await cargaMasivaService.validar(seleccionado));
        } catch (err) {
            setArchivo(null);
            mostrarError(err, 'No se pudo revisar el archivo.');
        } finally {
            setProceso('');
        }
    };

    const alElegir = (e) => {
        revisarArchivo(e.target.files[0]);
        e.target.value = ''; // Permite volver a elegir el mismo archivo después de corregirlo
    };

    const alSoltar = (e) => {
        e.preventDefault();
        setArrastrando(false);
        if (!ocupado) revisarArchivo(e.dataTransfer.files[0]);
    };

    const guardar = async () => {
        setProceso('guardando');
        try {
            const resultado = await cargaMasivaService.importar(archivo);
            reiniciar();
            setAviso({
                tipo: 'exito',
                titulo: 'Carga completada',
                mensaje: resultado.mensaje,
                detalles: resultado.personasNuevas > 0
                    ? [`Se agregaron ${resultado.personasNuevas} personas nuevas al catálogo de participantes.`]
                    : [],
            });
        } catch (err) {
            // Si el archivo dejó de ser válido (por ejemplo, alguien registró una de sus claves), se muestra la nueva revisión
            if (err.response?.data?.filas) setAnalisis(err.response.data);
            mostrarError(err, 'No se pudieron guardar los proyectos.');
        } finally {
            setProceso('');
        }
    };


    return (
        <>
            <Aviso aviso={aviso} onCerrar={() => setAviso(null)} />

            <div className="flex flex-col gap-space-md">
                <section className="bg-surface-container-lowest p-space-md sm:p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md">
                    <div>
                        <div className="flex items-center gap-space-xs">
                            <span className="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
                            <h2 className="font-headline-sm text-headline-sm text-on-surface">Carga masiva de proyectos</h2>
                        </div>
                        <p className="font-body-md text-body-md text-secondary mt-1">
                            Registra varios proyectos a la vez con la plantilla de Excel. No se guarda nada hasta que revises el archivo y confirmes.
                        </p>
                    </div>

                    <ol className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                        <li className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
                            <span className="font-label-sm text-label-sm text-primary font-semibold uppercase">Paso 1</span>
                            <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">Descarga la plantilla</h3>
                            <p className="font-body-sm text-body-sm text-secondary flex-1">
                                Trae las instrucciones y la lista de participantes registrados, para escribir sus nombres igual.
                            </p>
                            <button type="button" onClick={descargarPlantilla} disabled={ocupado} className={`${CLASE_BOTON_PRIMARIO} self-start`}>
                                <Icono nombre="download" className="text-[20px]" />
                                <span>{proceso === 'descargando' ? 'Descargando...' : 'Descargar plantilla'}</span>
                            </button>
                        </li>
                        <li className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
                            <span className="font-label-sm text-label-sm text-primary font-semibold uppercase">Paso 2</span>
                            <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">Llénala en Excel</h3>
                            <p className="font-body-sm text-body-sm text-secondary">
                                Un proyecto por fila en la hoja «Proyectos». Clave, tipo y título son obligatorios; cada participante va en su propia columna.
                            </p>
                        </li>
                        <li className="flex flex-col gap-space-sm p-space-md rounded-lg bg-surface-container-low">
                            <span className="font-label-sm text-label-sm text-primary font-semibold uppercase">Paso 3</span>
                            <h3 className="font-label-lg text-label-lg text-on-surface font-semibold">Sube el archivo</h3>
                            <div
                                onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
                                onDragLeave={() => setArrastrando(false)}
                                onDrop={alSoltar}
                                className={`flex-1 flex flex-col items-center justify-center gap-space-xs p-space-md rounded-lg border-2 border-dashed text-center transition-colors ${
                                    arrastrando ? 'border-primary bg-primary/5' : 'border-surface-container-high bg-surface-container-lowest'
                                }`}
                            >
                                <Icono nombre="upload_file" className="text-[28px] text-secondary" />
                                <p className="font-body-sm text-body-sm text-secondary">Arrastra aquí el .xlsx o</p>
                                <button
                                    type="button"
                                    onClick={() => entradaArchivo.current?.click()}
                                    disabled={ocupado}
                                    className={CLASE_BOTON_SECUNDARIO}
                                >
                                    Elegir archivo
                                </button>
                                <input
                                    ref={entradaArchivo}
                                    type="file"
                                    accept={`.xlsx,${TIPO_XLSX}`}
                                    onChange={alElegir}
                                    className="sr-only"
                                    tabIndex={-1}
                                    aria-label="Archivo de Excel con los proyectos"
                                />
                            </div>
                        </li>
                    </ol>
                </section>

                {proceso === 'revisando' && (
                    <p role="status" className="p-space-lg text-center bg-surface-container-lowest rounded-xl shadow-sm font-body-md text-body-md text-secondary">
                        Revisando «{archivo?.name}»...
                    </p>
                )}

                {analisis && archivo && (
                    <section className="flex flex-col gap-space-md">
                        <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
                            <div className="min-w-0">
                                <h2 className="font-headline-sm text-headline-sm text-on-surface break-all">Revisión de «{archivo.name}»</h2>
                                <p className={`font-body-sm text-body-sm mt-1 ${conErrores ? 'text-error' : 'text-secondary'}`}>
                                    {conErrores
                                        ? `Corrige ${analisis.resumen.conErrores === 1 ? 'la fila marcada' : `las ${analisis.resumen.conErrores} filas marcadas`} en el archivo y vuélvelo a subir. Mientras haya errores no se guarda ningún proyecto.`
                                        : 'Revisa las correcciones automáticas. Al confirmar se guardan todos los proyectos del archivo.'}
                                </p>
                            </div>
                            <div className="flex items-center gap-space-sm shrink-0">
                                <button type="button" onClick={reiniciar} disabled={ocupado} className={CLASE_BOTON_SECUNDARIO}>
                                    Cancelar
                                </button>
                                <button type="button" onClick={guardar} disabled={ocupado || conErrores} className={CLASE_BOTON_PRIMARIO}>
                                    <Icono nombre="save" className="text-[18px]" />
                                    <span>
                                        {proceso === 'guardando' ? 'Guardando...' : `Guardar ${textoProyectos(analisis.resumen.proyectos)}`}
                                    </span>
                                </button>
                            </div>
                        </div>

                        <RevisionCarga key={`${archivo.name}-${archivo.lastModified}`} analisis={analisis} />
                    </section>
                )}

                {!analisis && !ocupado && aviso?.tipo === 'exito' && (
                    <Link to="/admin" className="self-start inline-flex items-center gap-space-xs font-label-md text-label-md text-primary hover:text-primary-container">
                        <Icono nombre="arrow_back" className="text-[18px]" />
                        Ver la lista de proyectos
                    </Link>
                )}
            </div>
        </>
    );
};

export default AdminCargaMasiva;
