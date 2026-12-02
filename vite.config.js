import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import os from 'node:os'
import path from 'path'

const PUERTO = 5173

// Adaptadores virtuales que Windows, WSL o las máquinas virtuales agregan y que no son la red real
const ADAPTADORES_VIRTUALES = /vethernet|virtualbox|vmware|hyper-v|wsl|docker|loopback|bluetooth|tailscale|zerotier|hamachi/i
// Adaptadores físicos que conviene preferir cuando hay varios
const ADAPTADORES_FISICOS = /wi-?fi|wlan|wireless|ethernet|^eth|^en\d|^wl/i

const esIpPrivada = (ip) =>
  ip.startsWith('192.168.') || ip.startsWith('10.') || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)

// IPv4 de la red a la que está conectada la laptop al arrancar. HOST_IP la fuerza si hace falta.
function obtenerIPv4Local() {
  if (process.env.HOST_IP) return process.env.HOST_IP

  const candidatas = Object.entries(os.networkInterfaces())
    .filter(([nombre]) => !ADAPTADORES_VIRTUALES.test(nombre))
    .flatMap(([nombre, direcciones]) =>
      (direcciones ?? [])
        .filter((dir) => dir.family === 'IPv4' && !dir.internal && !dir.address.startsWith('169.254.'))
        .map((dir) => ({
          ip: dir.address,
          puntaje: (ADAPTADORES_FISICOS.test(nombre) ? 2 : 0) + (esIpPrivada(dir.address) ? 1 : 0),
        })),
    )
    .sort((a, b) => b.puntaje - a.puntaje)

  return candidatas[0]?.ip ?? 'localhost'
}

const ipLocal = obtenerIPv4Local()
const urlPortal = `http://${ipLocal}:${PUERTO}`

// Muestra en la terminal la dirección que hay que abrir en la PC y en el celular
const avisoDireccion = {
  name: 'aviso-direccion-red',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      setTimeout(() => server.config.logger.info(`\n  Portal en la red actual:  ${urlPortal}\n`), 0)
    })
  },
}

export default defineConfig({
  plugins: [react(), avisoDireccion],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      src: path.resolve(__dirname, 'src'),
    },
  },
  server: {
    // Escucha en todas las interfaces para que el sitio responda en la IP de la laptop
    host: true,
    port: PUERTO,
    strictPort: true,
    // Abre el navegador directo en la IP actual, no en localhost
    open: urlPortal,
    // Las peticiones a /api se reenvían al backend de esta misma PC; no dependen de la red
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
