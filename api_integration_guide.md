# Guía de Integración Backend ↔ Frontend (RedUT)

Esta documentación está diseñada para el Agente IA de tu entorno Frontend. Contiene el funcionamiento estructural del API, WebSockets y las reglas de limpieza de base de datos.

## 🔗 1. Configuración Base

- **Base URL:** `http://localhost:8000/api`
- **Autenticación:** Laravel Sanctum. Todas las rutas protegidas requieren el envío del Token en el header HTTP:
  `Authorization: Bearer 1|tuTokenSecreto...`
- **CORS:** Ya está configurado en `config/cors.php` abierto para `http://localhost:5173`. Si se hace deploy, debe ajustarse a los dominios del cliente final.

## 📡 2. Tiempo Real (WebSockets - Reverb)

Utilizamos el sistema nativo **Laravel Reverb**.
- **Servidor de Sockets:** `localhost`
- **Puerto por defecto:** `8080` (Para levantarlo manualmente: `php artisan reverb:start`)
  
**Canales de Publicación:**
Para el módulo 12 (Chat Global), el backend lanza el evento `message.sent` sobre canales públicos (por el momento de MVP):
- **Chat Global:** Canal `chat.global`
- **Chat por UT de origen:** Canal `chat.universidad.{id}` *(Ej. `chat.universidad.14`)*

En Vue.js, la subscripción se vería así usando Laravel Echo:
```javascript
Echo.channel('chat.global')
    .listen('.message.sent', (e) => {
        console.log('Nuevo mensaje global:', e);
    });
```
*(Nota el punto `.` antes del `message.sent`, indica que el backend sobrescribió el nombre de clase por convención).*

## 🛑 3. Ciclo de Vida y Reglas de BD Estrictas (Ghosts & Limpieza)

El sistema tiene cron-jobs configurados (se disparan a las 3:00 AM hora del servidor) que gestionan el ciclo de vida de la información pesada:

### Regla A: Eliminación Temporal ("Desactivar Cuenta")
Usa Soft Deletes nativo. La cuenta y sus asociaciones inmediatas desaparecen de la vista de todos (excepto historial de mensajes que caen en Fallback Null, ver más abajo).

### Regla B: Eliminación Dura (+4 Meses Inactivo)
Si un usuario desactiva su cuenta y pasan **4 meses (120 días)**, el Cronjob ejecuta un `forceDelete()`.
Esto rompe sus cimientos y destruye en un efecto dominó por `cascadeOnDelete`:
1. Sus amigos y bloqueos.
2. Todas sus publicaciones, comentarios y me gustas `(Posts / Comments)`.
3. Notificaciones.

### Regla C: El Sistema "Fantasma" (Egresados y Cuentas Eliminadas)
La única tabla que **NO** destruye el historial cuando una cuenta se elimina es `GlobalMessage`, debido a un `set null`.
Si el usuario manda un mensaje al chat general, y al año se elimina (Regla B), el backend enviará en el JSON del chat el campo: `is_deleted: true` y `is_egresado: true`, mostrando el nombre guardado en texto crudo como "Juan Pérez", para simular que es un fósil que ya no está.

### Regla D: Conversaciones Privadas (DMs) de Egresados / Inactivos
Si uno de tus contactos entra en estado `egresado` (o fue marcado post-graduación), a los **30 días**, el mismo Barrendero Nocturno erradicará el 100% de la conversación privada `1-a-1`, desapareciendo ambas bandejas para liberar base de datos extrema.

### Regla E: El Chat Global Efímero
Cualquier mensaje mandado en chats de Universidades **diferentes a UTC (ID 1)** que exceda las `48 horas` de existencia será permanentemente borrado de Base de Datos diariamente a las 3 AM. El Chat Nacional (Global) y el Chat UTC no envejecen, viven infinitamente en el scroll.

## 🛣️ 4. Mapa de Rutas Esenciales (Módulos Estudiantes Nivel 3)

### Autenticación y Perfil
| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/login` | Retorna Token Sanctum y objeto de usuario |
| POST | `/register` | Inyección de nuevo alumno |
| POST | `/auth/google` | OAuth pasivo |
| GET | `/auth/user` | Tus propios datos completos |
| PUT | `/profile` | Modificar foto, campos genéricos |
| PUT | `/settings/password` | Dispara el detector inteligente de cambio de claves (Enviar Mail Alerta) |
| POST| `/desactivar-cuenta` | Hace Soft Delete del alumno |
| DELETE| `/eliminar-cuenta`| Force delete instantáneo destructivo |

### Configuraciones, Privacidad y Dispositivos (Módulo 13)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/settings` | Ver mi configuración actual (privado, notificaciones, modos) |
| PUT | `/settings` | Actualizar preferencias |
| GET | `/security/devices` | Dispositivos y navegadores activos con tu cuenta |
| POST| `/security/devices/{id}/trust` | Marcar como confiable o mi IP |
| DELETE| `/security/devices/{id}` | Cerrar sesión en el smartphone o PC elegido |
| DELETE| `/security/devices/all` | Cerrar TODAS las demás ventanas y sesiones excepto la actual |

### Red Social Core (Posts y Feed)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/feed` | Línea de tiempo indexada usando los amigos + recomendaciones |
| POST | `/posts` | Crear publicación (Texto enriquecido/Imágenes admitidas max 4) |
| GET | `/posts/{id}` | Carga 1 post específico con todas sus respuestas |
| POST | `/posts/{id}/reactions` | Poner/Quitar Like al post |
| POST | `/posts/{id}/comments` | Responder la publicación. |

### Red Social: Amistades y Conexiones (Módulos 4 y 5)
| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/users/{id}/friend-request` | Enviar solicitud de amistad / Seguir |
| PUT | `/friend-requests/{id}/accept` | Aceptar solicitud |
| DELETE| `/friend-requests/{id}/reject` | Rechazar/Cancelar solicitud |
| GET | `/users/{id}/followers` | Lista de amigos / seguidores |
| GET | `/users/{id}/following` | A quién sigue |
| POST | `/users/{id}/block` | Bloquear usuario completamente |

### Mensajería Privada 1-a-1 (Módulo 6)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/messages/conversations` | Bandeja de entrada. Muestra últimos mensajes y conteo no leídos. |
| GET | `/messages/conversations/{id}` | Historial del chat con ID de conversación |
| GET | `/messages/user/{user_id}` | Buscar/Abrir chat directo con un usuario |
| POST | `/messages/send` | Enviar DM (Requiere `receiver_id` y `mensaje`) |
| PUT | `/messages/{id}/read` | Marcar mensaje como visto (palomitas azules) |

### Notificaciones y Alertas (Módulo 2)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/notifications` | Lista (paginada) de notificaciones push de sistema |
| GET | `/notifications/unread-count` | El numerito rojo de notificaciones pendientes |
| PUT | `/notifications/mark-all-read` | Marca todo como leído de golpe |
| PUT | `/notifications/{id}/mark-read` | Lee una sola específica |

### Motor de Búsqueda Avanzado (Fase 3)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/search/users` | Buscar alumnos (Requiere `?query=x` y `?search_by=username/matricula`) |
| GET | `/search/posts` | Buscar publicaciones por contenido o palabras clave (`?query=x`) |
| GET | `/search/hashtags` | Buscar publicaciones vinculadas a una etiqueta (`?hashtag=x`) |
| GET | `/search/marketplace` | Buscar productos de compra/venta (`?query=x`) |
| GET | `/search/history` | Listar las últimas 20 búsquedas del usuario activo |
| DELETE| `/search/history` | Vaciar historial de búsqueda |

### Mercado Estudiantil (Marketplace)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/marketplace` | Catálogo central. Filtros: `?category_id=x`, `?search=xx`, `?sort=price_asc/desc` |
| GET | `/marketplace/my-products` | Listado CRUD personal |
| POST | `/marketplace` | Colgar producto (Requiere `titulo`, `precio`, `estado_producto_id`) |
| POST | `/marketplace/{id}/status` | Pasar producto de Disponible a Vendido |
| POST | `/marketplace/{id}/questions` | Invoca Push Notifications al vendedor |
| POST | `/marketplace/{id}/reviews` | Si pasas un rating alto 3 veces, el vendedor gana Insginia de Confiable |

### Sistema de Moderación y Reportes (Módulo 9)
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/reports/my` | Historial de los reportes que tú has metido |
| POST| `/reports` | Presentar Ticket (Requiere `tipo_reporte`: usuario, post, comentario, mensaje, global_message, marketplace_product) |

### Chat Global, Universitario y Websockets
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/global-chat/global` | Saca el historial infinito General. Soporta paginación con `?before_id=` |
| GET | `/global-chat/utc` | Saca el historial infinito de la UTC. |
| GET | `/global-chat/other/{id}` | Historial 48 Horas de la otra uni. |
| POST | `/global-chat/send` | Dispara el mensaje internamente (Lanza el Broadcaster) |
| POST | `/global-chat/send-anonymous` | Solo acepta 1 hit diario. Retorna 429 Limit si el quota expira |
| GET | `/global-chat/online-users` | Cuenta usuarios conectados últimos 5 min. |

> **Sugerencia de Frontend:** Construye todos tus stores (Vuex / Pinia) en base a estos endpoints de módulos separados, nunca trates de mantener el Marketplace mezclado con el Chat de Red Social. Todo debe fluir individual, e instalar Axios interceptors para colar el *Bearer Token* es mandatario!
