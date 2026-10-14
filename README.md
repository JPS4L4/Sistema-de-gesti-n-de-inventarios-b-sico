# Bodega: gestión de inventario

Aplicación web para gestionar un inventario de productos: alta, edición y baja con validación,
ajuste de stock (entradas y salidas), historial de movimientos, exportación a CSV e informes con
gráficos. Tema claro y oscuro, adaptable a móvil.

Hecha con React 19, TypeScript, Vite y Recharts. Los datos se guardan en el navegador
(`localStorage`); la primera vez se cargan productos de demostración desde dummyjson.com.

## Scripts

| Comando           | Qué hace                              |
| ----------------- | ------------------------------------- |
| `npm install`     | Instala las dependencias              |
| `npm run dev`     | Servidor de desarrollo                |
| `npm run build`   | Comprueba tipos y genera `dist/`      |
| `npm run preview` | Sirve la compilación de producción    |
| `npm test`        | Pruebas con Vitest                    |
| `npm run lint`    | ESLint                                |

## Acceso de demostración

No hay servidor de autenticación: el acceso es simulado.

- Usuario: `admin`
- Contraseña: `1234`

Desde el menú de usuario se puede cerrar sesión o restablecer los datos de demostración.
