# Privada Acacias — Aplicación Web

Aplicación web para la gestión integral de **Privada Acacias** con perfiles de **Administrador / Tesorería**, **Residente** y **Vigilante**, construida con React, TypeScript, Vite, Tailwind CSS y Firebase (Authentication y Firestore).

## Funcionalidades principales

- **Finanzas y Tesorería**: Registro de ingresos y egresos, aprobación de comprobantes de residentes, gestión de movimientos, firma digital del tesorero, emisión de recibos imprimibles/PDF con importe en letra y reportes financieros mensuales con saldo acumulado.
- **Residentes**: Menú de pagos (subida de comprobantes e historial con recibos firmados), agenda e historial de visitas, vigilante en turno y perfil con vehículos.
- **Vigilancia**: Registro de entradas y salidas de visitantes en tiempo real, bitácora de accesos por rango de fechas e identificación, y reportes de incidencias con seguimiento de estado.
- **Control de acceso**: Autenticación con Firebase (Google o correo/contraseña) y asignación automática de rol basada en invitaciones administradas en Firestore.

## Requisitos previos

- Node.js 20+
- Configuración de proyecto Firebase en `firebase-applet-config.json` y reglas en `firestore.rules`.

## Instalación y compilación

```bash
npm install
npm run dev
```

Comandos disponibles:

- `npm run dev` — Inicia el servidor de desarrollo en `http://localhost:3000`.
- `npm run lint` — Verifica tipos con TypeScript (`tsc --noEmit`).
- `npm run build` — Genera el paquete de producción en `dist/`.
- `npm run preview` — Previsualiza la compilación de producción.
