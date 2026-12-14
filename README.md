# Trello Clone

Tablero Kanban personal creado con React y Vite. Permite organizar tarjetas por listas, moverlas mediante drag and drop y editar detalles, descripción, color y checklists.

## Funcionalidades

- Crear, renombrar, reordenar y eliminar listas.
- Crear, editar, mover y eliminar tarjetas dentro del tablero.
- Abrir el detalle de una tarjeta para cambiar su descripción y color, y gestionar checklists.
- Guardar el tablero y los colores favoritos en `localStorage`.
- Diseño adaptable para pantallas pequeñas y avisos para acciones y errores de guardado.

## Desarrollo

Requiere Node.js y npm.

```bash
npm install
npm run dev
```

## Comprobaciones

```bash
npm run lint
npm run build
```

## Alcance actual

La persistencia es local al navegador y no sincroniza entre dispositivos. No hay backend ni autenticación configurados. El contenido guardado permanece en el navegador hasta borrar sus datos. Para colaboración o persistencia remota se necesita conectar un servicio de API y definir el modelo de usuarios y permisos.
