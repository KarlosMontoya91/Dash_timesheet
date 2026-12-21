# Spectra Timesheet — Panel Personal de Actividades y Productividad

Dashboard interactivo en **React 19 + TypeScript + Vite + Zustand + dnd-kit** adaptado a tu reporte oficial de **Timesheet** (`Timesheet_211226.csv`, **1,971 registros reales** · **6,260.0 horas** · **2024–2026**).

- **Sitio en GitHub Pages**: `https://karlosmontoya91.github.io/Dash_timesheet/`
- **Idioma**: Switch instantáneo **ES / EN** en la cabecera (Español predeterminado) con traducción completa de menús, KPIs, gráficas, categorías, calendarios y tooltips.
- **Saludo dinámico**: cambia automáticamente según la hora real del día (*Buenos días / Buenas tardes / Buenas noches, Karlos Montoya*).
- **Estética y animaciones**: conserva intactas las 4 paletas (`Spectrum`, `Citrus`, `Lagoon`, `Berry`) con revelado líquido (`View Transitions`), modo claro/oscuro, fichas 3D y las 14 vistas operativas.
- **CSV en vivo**: permite registrar nuevas actividades diarias, importar nuevos archivos `Timesheet_*.csv` (reemplazar o combinar) y exportar a CSV.

## Ejecución local en Windows (PowerShell)

```powershell
Set-Location -LiteralPath "C:\Users\cumc910208132\Documents\proyectosKRM\Dashboard_dinamico_control_inmobiliario\Dash_timesheet"
npm install
npm run dev
```

Disponible en `http://127.0.0.1:5177/overview`.

## Comandos

- `npm run dev` — servidor de desarrollo en el puerto `5177`
- `npm run typecheck` — verificación estricta de tipos
- `npm run lint` — ESLint
- `npm run test` — pruebas unitarias con Vitest
- `npm run build` — build de producción para GitHub Pages (`base: /Dash_timesheet/` + `404.html`)
