# Events MicroService (events-ms)

Reemplaza a `products-ms`. El catálogo ahora son **eventos** (conciertos, teatro,
deportes, conferencias, festivales) y lo que se vende son **boletos** con cupo limitado.

- Transporte: NATS. Base de datos: SQLite (Prisma 7 + better-sqlite3).
- Modelo `Event`: título, descripción, categoría, recinto, ciudad, fecha, precio,
  capacidad, `ticketsSold`, imagen y `available` (soft delete).
- `validateEvents` revisa existencia, que el evento no haya pasado y que haya cupo.
- Escucha `order.paid` para sumar boletos vendidos.

## Desarrollo

1. `npm install`
2. `cp .env.template .env`
3. Crear la BD y cargar eventos de ejemplo: `npm run db:setup`
4. Tener NATS levantado (`docker compose up -d` en `ares-launcher`)
5. `npm run start:dev`

## Mensajes

| Patrón | Payload |
|---|---|
| `{cmd:'findAllEvents'}` | `{ page, limit, category?, search?, upcoming? }` |
| `{cmd:'findOneEvent'}` | `{ id }` |
| `{cmd:'createEvent'}` / `{cmd:'updateEvent'}` | datos del evento (+ `id` al actualizar) |
| `{cmd:'deleteEvent'}` | `{ id }` |
| `{cmd:'validateEvents'}` | `{ items: [{ eventId, quantity }] }` |
| `order.paid` (evento) | `{ orderId, items: [{ eventId, quantity }] }` |
