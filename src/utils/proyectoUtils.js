// Longitudes máximas de la tabla `proyecto` y del catálogo de participantes (las mismas que valida el backend).
// 'participantes' es el número máximo de personas por proyecto.
export const LIMITES = { clave: 100, proyecto: 1000, objetivo: 1000, nombre: 150, participantes: 30 };

export const ETIQUETA_TIPO = {
    interno: 'Proyecto Interno',
    externo: 'Proyecto Externo',
};

export const TIPOS = [
    { id: 'interno', texto: 'Interno', descripcion: 'Proyecto del instituto' },
    { id: 'externo', texto: 'Externo', descripcion: 'Con empresa u organismo externo' },
];

export const obtenerIniciales = (nombre = '') => {
    const palabras = nombre.trim().split(/\s+/).filter((palabra) => palabra && !palabra.endsWith('.'));
    return palabras.slice(0, 2).map((palabra) => palabra[0].toUpperCase()).join('');
};

// Quita mayúsculas y acentos para que la búsqueda no dependa de ellos
export const normalizarTexto = (texto = '') =>
    texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const coincideBusqueda = (proyecto, busqueda) => {
    const termino = normalizarTexto(busqueda.trim());
    if (!termino) return true;
    return [proyecto.clave, proyecto.proyecto, proyecto.objetivo, ...(proyecto.participantes || [])]
        .some((campo) => normalizarTexto(campo || '').includes(termino));
};
