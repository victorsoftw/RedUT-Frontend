1.no cargan el apartado de ver la lista de todos los que han reaccionado a una publicación, y al dar clic en el perfil de uno de la lista me debe mandar a ver su perfil

2.error de diseño en mensajes privados 1 a 1, la parte de escribir mensaje desaparece hacia abajo cuando ya son varios mensajes en el chat

3.implementar las funciones y reglas de mensajería 1 a 1 de WhatsApp a RedUT, solo lo de editar, seleccionar, eliminar y responder mensaje, por ahora

4.quitar eso de que aparezca una banderita roja de reportar mensaje en cada mensaje que manda el otro usuario y arreglar que se vea la foto de perfil del usuario con el que converso, tanto en el chat como en la parte de la lista de activos y solicitudes

5.poner 3 puntos en la esquina superior derecha del chat y que abrirá las opciones de reportar, bloquear y eliminar chat

6.hace falta la opción de notificaciones para el usuario, que funcione como las notificaciones de Facebook y WhatsApp. debemos implementar notificaciones que no sean correos, que sea directos de la app, que se le avise de todos los eventos, cuando alguien le da like a su publicación o a su comentario, cuando le responden un comentario, cuando le mandan mensaje o solicitud de mensaje, cuando lo sigue un usuario nuevo, cuando hay un evento o noticia nueva y cuando el estado de un reporte que hizo cambio de estado o cuando recibió una sanción por un reporte que recibió 

7.hacer que cargue la foto de perfil del vendedor cuando doy clic en una publicación de Marketplace y falta adaptar a tema oscuro la carta que muestra el producto cuando das clic en ella

8.quitar la opción de preguntas publicas por el producto en Marketplace y arreglar que muestre el precio y descripción 

9.errores a corregir en marketplace para hacerlo más comodo y completo: agregar la opción de guardar producto ya que no funciona actualmente y ni hay un apartado en las vistas(no disponible en productos que vende el mimso usuario), crear en Marketplace el apartado de productos guardados, hace falta la opción de eliminar mis productos publicados en marketplace, no se guarda correctamente la categoría que se elige al crear un producto en marketplace, cuando escojo tecnologia se guarda de categoria alimentos y bebidas, aunque cuando me voy al filtro de solo productos de tecnología y electrónica si me aparecen esos dos productos, mal mapeo en las categorías de Marketplace, son las incorrectas las que se muestran en Marketplace y al momento de elegir una categoría cuando publicas un producto.

todas las rutas existentes para marketplace en el backend: / Marketplace
    Route::prefix('marketplace')->group(function () {
        Route::get('/', [MarketplaceController::class, 'index']);
        Route::get('/my-products', [MarketplaceController::class, 'myProducts']);
        Route::post('/', [MarketplaceController::class, 'store']);
        Route::get('/{id}', [MarketplaceController::class, 'show']);
        Route::put('/{id}', [MarketplaceController::class, 'update']);
        Route::delete('/{id}', [MarketplaceController::class, 'destroy']);


10.verificar que funcionen los reportes, poder reportar publicaciones, publicación en Marketplace, a un usuario, un mensaje en chat universitario, etc...


pendientes reales:

11.no funciona motor de busqueda general, mal mapeo en el motor de búsqueda, los filtros están mal, por eso no funciona el motor de búsqueda general para todo RedUT en el menú, debe servir para buscar publicaciones, usuarios, cosas en Marketplace, noticias y eventos, además de filtrar bien.

12.mapear y conectar bien los requerimientos de estudiante en configuración, privacidad y seguridad, por ejemplo quitar la opción de cambiar de idioma(no es rf y es innecesario)

13.agregar buzón de quejas y sugerencias, es importante para mejorar, corregir errores, feedback, etc.., sera un texto de hasta 500 caracteres y oportunidad de 4 imagenes, este apartado igual se tiene que agregar en el panel de administrador y superadministrador.

14.en la carta de estadísticas del perfil, cambiar los textos de seguimiento, que diga seguidores de "username de la persona", o si es mi perfil que diga mis seguidores, y en el otro que siga personas que sigue "username de la persona", o si es mi perfil que diga personas que sigo. y falta agregar la opción de, estas seguro de que quieres salir?, cuando se da clic en cerrar sesión

15.errores con notificación de nuevo inicio de sesión por gmail, cuando me registro e inicio sesión por primera vez me llega un correo de advertencia de nuevo inicio de sesión, lo cual no tiene sentido, es incorrecto, y también cuando salgo de la red social, y después vuelvo a iniciar sesión, me llega tambien el correo de advertencia de nuevo inicio de sesión, se supone que desde el primer dia queda registrado mi dispositivo, entiendes? esas dos cosas no tienen sentido.

16.la responsividad de la plataforma fue mejorada bastante pero aun hay cosas para mejorar, lo importane es dejar listo el panel de estudiante, los demás paneles es casi 100% seguro que se usaran en computadora. en responsividad del panel de estudiante, cuando doy clic en el icono de notificaciones se abre la caja hacia la izquiera, lo cual causa que no se vea, se sale de la pantalla, tiene que abirse hacia el lado derecho, cuando doy clic en el icono de mi avatar para que se habran las opciones de mi peril, configuraciones y cerrar sesión, como que se transparenta y da la sensasión de que falla el touch del teléfono porque no racciona bien a los clics hasta que se da clic especificamente en la primer letra de cada opción.
otra cosa de responsividad es que se ve muy mal en mensajeria la parte donde se va viendo el mensaje que estoy escribiendo, se alarga haci abajo de 2 letras o 1 letra hacia abajo, no hay espacio para que se vea corrido, el espacio de la caja donde se meustra el mensaje que estoy escribiendo debe ser mas espaciosa, aprovehcar el espacio y los iconos de emoji, archivos y enviar mensaje hacerlos un poco mas chicos y hacerlos hacia la orilla.
en el modulo de chat global todo se encima, mira las imagenes*adjuntar imagenes*es lo mismo tanto en chat global como universitario.
en marketplace hacer que el apartado de categorias para filtrar productos en marketplace se derrumbe, que se haga desplegable. y tambien acomodar la parte de comentarios, se salen de la pantalla el boton eliminar, y más cuando es un comentario de respuesta a otro comentario

17.falta agregar sanciones en notficaciones. cuando me hagan o me llegue una notificación que me aparesca al dar clic en el icoono y en el apartado de ver todas las notificaciones un filtro para sanciones

18.quitar la opción de poder enviar fotos por mensajes privados, solo texto y emojis

errores pendientes en pocas palabras para quedar listo para hostear:
error en configuración y privacidad, error en perfil en información basica al dar
editar perfil, errores de consola en mensajeria privada y motor de busqueda general falla por completo.

