En este documento explicare la lógica de RedUT.

La plataforma cuenta con varias reglas, son reglas implementadas para una organización óptima y asegurar la comodidad de los usuarios.

1). Autenticación

Tecnología destacada en este punto: **canal de correo nativo de Laravel con SMTP de Gmail**

Para empezar analicemos lo más importante en lo cual todo gira alrededor, el correo institucional de los estudiantes es simplemente tan sencillo que es una maravilla, no se complica y es optima para hacer posible la red social exclusiva.

Formato alxx-xxx-xxxx@utdelacosta.edu.mx

Ejemplo: [al05-023-0323@utdelacosta.edu.mx](mailto:al05-023-0323@utdelacosta.edu.mx)

Se divide en 3 grupos de caracteres separados por un “-“ y al final va el dominio de la universidad “@utdelacosta.edu.mx”, en el futuro será muy fácil aceptar estudiantes oficiales de otras universidades con solo tener el dominio de la UT a la que pertenecen, aunque faltaría revisar el formato de los correos institucionales de las otras universidades UT.

Ahora desglosemos, en el primer grupo de caracteres “al” significa alumno, es algo que todos los correos institucionales llevan, 05 es el numero de carrera a la que pertenece, esto fue fácil de descubrir, use Gmail con mi correo institucional para descubrir varia formación, existen 9 carreras, cada una con su número:

01-Administración

02-Agrobiotecnología

03-Mercadotecnia

04-Procesos Alimentarios

05-Desarrollo de software

06-Acuicultura

07-Turismo

08-Gastronomía

09-Contaduria

(estos nombres no son el nombre especifico de la carrera porque se dividen en tsu e ing o tsu y lic, estos nombres solo se usan para referirse en general a la carrera, recordar este dato para la regla de negocio 2:Orden Jerárquico)

El segundo grupo de caracteres puede sonar algo irrelevante por ahora, tal vez sea útil y se me ocurra usarlo después para algo, pero 023 solo significa que fui el número 23 en inscribirme a la carrera en el año que me inscribí.

Todos los estudiantes ingresan oficialmente como estudiantes alrededor del 1 de septiembre de cada año, a veces el 2 o 3, pero no hay problema.

El tercer grupo de caracteres es muy importante para el sistema, en el correo de ejemplo es 0323, lo que esto significa es, los primeros 2 dígitos 03 no significan nada, todos los correos lo llevan por defecto así como “al”, lo importante esta en el tercer y cuarto digito “23”, ese es el año en que ingresé, 2023, así que ya con esto se ha recolectado información clave de mí.

Me inscribí a la carrera 05(TI-Tecnologías de la información) siendo el numero 23(esto es irrelevante), ingrese a estudiar oficialmente el 1 de septiembre del 2023, el plan de estudio de mi carrera dura 11 cuatrimestres, o sea, 3 años y 8 meses, calculando estaré graduado para el 1 de mayo de 2027. Es así para al menos para los de mi generación 2023 hacia atrás, porque para la generación 2024 el plan de estudios de todas las carreras cambio a 10 cuatrimestres, así que el cálculo de cuando se graduaran será diferente para los que tienen un 24 en el cuarto grupo de su correo institucional(representando que ingresaron en el año 2024), ejemplo: [alxx-xxx-xx24@utdelacosta.edu.mx](mailto:alxx-xxx-xx24@utdelacosta.edu.mx).

Esta información es fundamental para el sistema, porque el estudiante al tener un limite como estudiante vigente, también lo tendrá en la plataforma, solo tendrá acceso hasta una semana después de su día final según su plan de estudios, calculando que empezó el 1 de septiembre, esto para que de tiempo de ir despidiéndose y disfrutar sus últimos días en la plataforma.

2). Orden de cuentas estudiantes

Tecnología destacada en este punto: **Biblioteca carbon de laravel**

Ahora lo que sigue es explicar la estructura que tendrá la plataforma sobre los estudiantes sabiendo toda la información anterior gracias al correo institucional.

Universidad->Dirección Académica->Carrera

Existen 3 direcciones académicas en la universidad tecnológica de la costa, cada dirección académica tiene sus carreras, las carreras están ligadas a su dirección académica y las direcciones académicas están ligadas a la universidad.

En este caso usando el ejemplo [al05-023-0323@utdelacosta.edu.mx](mailto:al05-023-0323@utdelacosta.edu.mx) pertenezco a la carrera 05-Desarrollo de Software y mi carrera esta ligada a la dirección académica DITI(dirección de tecnologías de la información), y pues dicha dirección académica está ligada a la universidad ut de la costa.

Pero hay un detalle clave del que hay que hablar, **los niveles de estudio**, cada carrera se divide en dos niveles, dependiendo si es una ingeniería o una licenciatura. Todas las carreras se dividen en **dos títulos**, así es el **plan de estudios** de las universidades tecnológicas para formar en un periodo no tan largo a los estudiantes para el mundo laboral, primero hay un título que es como un título intermedio, sirve para trabajar o en caso de ya no poder o querer seguir estudiando ya tienes por lo menos un título de técnico superior universitario, pero eso no contaría como hacer la carrera completa, la carrera completa es terminar el resto de los cuatrimestres hasta recibir el título de ing o lic, dependiendo la carrera.

He de recordar que el plan de estudios del correo de ejemplo [al05-023-0323@utdelacosta.edu.mx](mailto:al05-023-0323@utdelacosta.edu.mx) dura 11 cuatrimestres, 6 cuatrimestres de tsu y 5 cuatrimestres de ingeniería. Es así para al menos para los estudiantes de la **generación 2023 hacia atrás**, porque para la **generación 2024** el plan de estudios de todas las carreras cambio a 10 cuatrimestres, 6 cuatrimestres de tsu y 4 de ingeniería o licenciatura, dependiendo la carrera.

**1.Dirección en ciencias agropecuarias(DICA)**

Técnico superior universitario en Agrobiotecnología->Ingeniería en Agrobiotecnología

Técnico superior universitario en procesos alimentarios->ingeniería en procesos alimentarios

Técnico superior universitario en acuicultura->Ingeniería en acuicultura

**2.Dirección de negocios(DINE)**

Técnico superior universitario en turismo-> Licenciatura en desarrollo turístico sustentable

Técnico superior universitario en administración->Licenciatura en gestión del capital humano

Técnico superior universitario en mercadotecnia->Licenciatura en innovación de negocios y mercadotecnia

Técnico superior universitario en gastronomía->Licenciatura en Gastronomía

Técnico superior universitario en contaduría ->Licenciatura en Contaduría

**3.Dirección de Tecnologías de la información(DITI)**

Técnico superior universitario en desarrollo de software multiplataforma->Ingeniería en Desarrollo y Gestión de Software

3). Reglas mensajería

Tecnología destacada en este punto: **Reverb**

Reverb también se usa para los comentarios de publicaciones, para que sean en tiempo real y se refleje a los demás usuarios.

La plataforma cuenta con mensajería privada 1 a 1 y un chat universitario que actúa como si fuera un grupo de WhatsApp, todos los estudiantes registrados en la plataforma podrán mandar mensaje, ambas opciones de mensajería ocurren en tiempo real, sin necesidad de recargar la página, pero estas 2 cosas cuentan con reglas para un mantenimiento óptimo para la plataforma.

Para la mensajería privada 1 a 1 es así: si no eres amigo de una persona puedes mandarle solicitud de mensaje de hasta dos mensajes siempre y cuando el otro usuario tenga activado recibir solicitud de mensaje, para poder mandar mensaje ambos deben ser amigos, y la forma de ser amigos es que ambos se sigan, de esa forma no habrá ningún problema o limite para poder mensajear libremente, en mensajería solo se puede usar texto y emojis, ahora lo profesional viene cuando uno de los usuarios del chat se le acaba su tiempo como estudiante y por ende en la plataforma según su correo electrónico, se sabe bien que al usuario se le permite ingresar hasta una semana después de haber cumplido con su tiempo de vida universitaria, después de eso todo de el y lo relacionado con el se elimina, el chat con la otra persona se elimina por completo, y si el otro usuario es alguien de nuevo ingreso solo desaparece esa conversación de sus chats.

Para la mensajería de chat universitario las reglas se ponen mas complejas y se pondrán aún más complejas: RedUT implementa una **política de retención diferenciada** que equilibra nostalgia comunitaria, rendimiento técnico y privacidad estudiantil. El sistema gestiona tres tipos de comunicación con estrategias distintas de persistencia.

**POLÍTICA DE RETENCIÓN POR TIPO DE CHAT**

**CHAT UNIVERSITARIO (UTC)**

**Retención:** **INFINITA**  
**Eliminación:** **NUNCA**

**Descripción:**

- Todos los mensajes se preservan desde el primer día
- Memoria histórica de la comunidad universitaria
- Usuarios egresados aparecen con su nombre/username original
- Fotos de perfil y datos actuales solo disponibles para usuarios activos

**Razón de negocio:**

- Sentido de pertenencia e identidad institucional
- Archivo histórico de la comunidad UTC
- Control total sobre los datos de la propia universidad

**Implementación técnica:**

\-- NO se aplica limpieza automática

\-- user_id con onDelete('set null')

\-- user_nombre y user_username guardados al crear mensaje

**CHAT GLOBAL (NACIONAL)**

**Retención:** **INFINITA**  
**Eliminación:** **NUNCA**

**Descripción:**

- Espacio de convivencia entre estudiantes de todas las UTs de México
- Rompe barreras institucionales
- Preserva la memoria colectiva nacional
- Mismo manejo de usuarios egresados que Chat UTC

**Razón de negocio:**

- Feature diferenciador (flagship)
- Memoria colectiva estudiantil a nivel nacional
- Conexión intergeneracional entre estudiantes

**Implementación técnica:**

\-- Misma estructura que Chat UTC

\-- chat_type = 'global'

\-- universidad_id = null

**CHAT UNIVERSITARIO (OTRAS UTs)**

**Retención:** **1 semana HORAS**  
**Eliminación:** **semanal(automática)**

**Descripción:**

- Mensajes eliminados automáticamente después de 168 horas
- Solo para universidades distintas a UTC
- Chat "efímero" para otras instituciones

**Razón de negocio:**

- Escalabilidad (evita crecimiento exponencial de BD)
- UTC mantiene privilegio de historial completo
- Otras UTs tienen funcionalidad básica

**MENSAJERÍA PRIVADA (1 A 1)**

**Retención:** **HASTA GRADUACIÓN**  
**Eliminación:** 1 mes después de egresar **(automática al egresar 1 de los 2)**

**Descripción:**

- Conversaciones privadas entre estudiantes
- Eliminación automática cuando **CUALQUIERA** de los dos usuarios se gradúa
- 1 mes de gracia después de fecha de graduación esperada

**Razón de negocio:**

- Auto-limpieza orgánica cada 3-4 años
- Usuarios migran a WhatsApp/Instagram de todos modos
- Evita crecimiento infinito de BD
- Respeta ciclo de vida estudiantil

**Ejemplo:**

Estudiante A (generación 2023) ←→ Estudiante B (generación 2025)

|

|--Conversación activa: 2023-2027

|--Enero 2027: Estudiante A se gradúa (estado = 'egresado')

|--Febrero 2027: Sistema detecta egreso (1 mes después)

|--Sistema elimina: TODA la conversación + mensajes

**MANEJO DE USUARIOS ELIMINADOS (EGRESADOS)**

**EN CHAT GLOBAL Y UNIVERSITARIO**

**Datos preservados:**

- Nombre completo del usuario (guardado en user_nombre)
- Username del usuario (guardado en user_username)
- Contenido del mensaje
- Fecha y hora del mensaje
- Reacciones y respuestas

**Datos NO disponibles:**

- Foto de perfil
- Acceso al perfil del usuario
- Información de carrera/contacto
- Estado "en línea"

**Visualización en UI:**

javascript

{

"user": {

"id": null,

"nombre": "Juan Pérez", //Guardado

"username": "juanp2023", //Guardado

"foto": null, //No disponible

"is_deleted": true //Badge "Egresado"

}

}

**Indicador visual:**

- Badge "Egresado" junto al nombre
- Avatar genérico/placeholder
- Nombre no clickeable

**EN MENSAJERÍA PRIVADA**

**Datos preservados:**

- NINGUNO - conversación completamente eliminada

**Razón:**

- Mensajes privados no tienen valor histórico comunitario
- Privacidad del egresado
- Auto-limpieza de BD

Si en el futuro la situación económica y apoyo cambia, estas reglas pueden cambiar y mejorar para ser mas flexibles.