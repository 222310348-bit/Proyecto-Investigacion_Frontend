import { useMemo, useState } from 'react';
import Icono from './Icono';

const FILTROS = [
    { id: 'todas', texto: 'Todas' },
    { id: 'errores', texto: 'Con errores' },
    { id: 'avisos', texto: 'Con avisos' },
];

const ETIQUETA_TIPO = { interno: 'Interno', externo: 'Externo' };

const indicador = ({ icono, valor, texto, clase }) => (
    <div className={`flex items-center gap-space-sm px-space-md py-space-sm rounded-lg ${clase}`}>
        <Icono nombre={icono} className="text-[22px]" />
        <div>
            <span className="block font-headline-sm text-headline-sm leading-none">{valor}</span>
            <span className="block font-label-sm text-label-sm mt-0.5">{texto}</span>
        </div>
    </div>
);

const listaMensajes = (mensajes, clase, icono) => (
    <ul className="flex flex-col gap-1">
        {mensajes.map(({ columna, mensaje }) => (
            <li key={`${columna}-${mensaje}`} className={`flex items-start gap-1.5 font-body-sm text-body-sm ${clase}`}>
                <Icono nombre={icono} className="text-[16px] mt-0.5 shrink-0" />
                <span>
                    <span className="font-semibold">{columna}:</span> {mensaje}
                </span>
            </li>
        ))}
    </ul>
);

// Revisión fila por fila del archivo de carga masiva. 'analisis' es { filas, resumen } del backend
const RevisionCarga = ({ analisis }) => {
    const [filtro, setFiltro] = useState('todas');
    const { filas, resumen } = analisis;

    const visibles = useMemo(() => filas.filter((fila) =>
        filtro === 'todas'
        || (filtro === 'errores' && fila.errores.length > 0)
        || (filtro === 'avisos' && fila.avisos.length > 0)
    ), [filas, filtro]);

    const conteo = { todas: resumen.proyectos, errores: resumen.conErrores, avisos: resumen.conAvisos };

    return (
        <div className="flex flex-col gap-space-md">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-sm">
                {indicador({
                    icono: 'description',
                    valor: resumen.proyectos,
                    texto: 'proyectos en el archivo',
                    clase: 'bg-surface-container-low text-on-surface',
                })}
                {indicador({
                    icono: 'error',
                    valor: resumen.conErrores,
                    texto: resumen.conErrores === 1 ? 'fila con errores' : 'filas con errores',
                    clase: resumen.conErrores > 0 ? 'bg-error-container/60 text-error' : 'bg-surface-container-low text-secondary',
                })}
                {indicador({
                    icono: 'warning',
                    valor: resumen.conAvisos,
                    texto: resumen.conAvisos === 1 ? 'fila con correcciones' : 'filas con correcciones',
                    clase: resumen.conAvisos > 0 ? 'bg-[#fffbeb] text-[#92400e]' : 'bg-surface-container-low text-secondary',
                })}
                {indicador({
                    icono: 'person_add',
                    valor: resumen.personasNuevas,
                    texto: resumen.personasNuevas === 1 ? 'persona nueva' : 'personas nuevas',
                    clase: 'bg-surface-container-low text-on-surface',
                })}
            </div>

            <div className="flex items-center gap-space-xs overflow-x-auto pb-1">
                {FILTROS.map((opcion) => (
                    <button
                        key={opcion.id}
                        type="button"
                        onClick={() => setFiltro(opcion.id)}
                        aria-pressed={filtro === opcion.id}
                        className={`px-space-md py-space-xs rounded-full font-label-sm text-label-sm whitespace-nowrap transition-colors ${
                            filtro === opcion.id
                                ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                                : 'bg-surface-container text-secondary hover:text-on-surface hover:bg-surface-container-high'
                        }`}
                    >
                        {opcion.texto} ({conteo[opcion.id]})
                    </button>
                ))}
            </div>

            <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-surface-container-low text-secondary font-label-md text-label-md">
                            <tr>
                                <th scope="col" className="py-space-sm px-space-md font-semibold">Fila</th>
                                <th scope="col" className="py-space-sm px-space-md font-semibold min-w-[280px]">Proyecto</th>
                                <th scope="col" className="py-space-sm px-space-md font-semibold min-w-[200px]">Participantes</th>
                                <th scope="col" className="py-space-sm px-space-md font-semibold min-w-[300px]">Revisión</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-container">
                            {visibles.map(({ fila, datos, errores, avisos }) => (
                                <tr key={fila} className={errores.length > 0 ? 'bg-error-container/20' : undefined}>
                                    <td className="py-space-md px-space-md align-top font-code-tech text-code-tech text-secondary">{fila}</td>
                                    <td className="py-space-md px-space-md align-top">
                                        <div className="flex flex-wrap items-center gap-space-xs mb-1">
                                            <span className="font-code-tech text-code-tech bg-surface-container text-on-surface px-space-sm py-0.5 rounded">
                                                {datos.clave || 'Sin clave'}
                                            </span>
                                            {ETIQUETA_TIPO[datos.tipo] && (
                                                <span className="font-label-sm text-label-sm text-secondary">{ETIQUETA_TIPO[datos.tipo]}</span>
                                            )}
                                        </div>
                                        <p className="font-body-sm text-body-sm text-on-surface line-clamp-2">{datos.proyecto || 'Sin título'}</p>
                                    </td>
                                    <td className="py-space-md px-space-md align-top font-body-sm text-body-sm text-on-surface">
                                        {datos.participantes.length > 0 ? datos.participantes.join(', ') : '—'}
                                    </td>
                                    <td className="py-space-md px-space-md align-top">
                                        <div className="flex flex-col gap-space-xs">
                                            {errores.length > 0 && listaMensajes(errores, 'text-error', 'error')}
                                            {avisos.length > 0 && listaMensajes(avisos, 'text-[#92400e]', 'warning')}
                                            {errores.length === 0 && avisos.length === 0 && (
                                                <span className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-[#065f46]">
                                                    <Icono nombre="check_circle" className="text-[16px]" />
                                                    Lista para guardarse
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {visibles.length === 0 && (
                    <p className="p-space-lg text-center font-body-md text-body-md text-secondary">No hay filas en este filtro.</p>
                )}
            </div>
        </div>
    );
};

export default RevisionCarga;
