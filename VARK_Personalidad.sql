CREATE DATABASE VARK_Personalidad;
GO

USE VARK_Personalidad;
GO

CREATE TABLE Usuario (
    UsuarioID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Correo NVARCHAR(100) NOT NULL UNIQUE,
    Password NVARCHAR(255) NOT NULL,
    TipoUsuario NVARCHAR(20) NOT NULL CHECK (TipoUsuario IN ('ADMIN','ALUMNO')),
    Activo BIT DEFAULT 1,
    FechaRegistro DATETIME DEFAULT GETDATE()
);

CREATE TABLE Grupo (
    GrupoID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(255)
);

CREATE TABLE UsuarioGrupo (
    UsuarioGrupoID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    GrupoID INT NOT NULL,
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE,
    FOREIGN KEY (GrupoID) REFERENCES Grupo(GrupoID) ON DELETE CASCADE
);

CREATE TABLE PreguntaVARK (
    PreguntaID INT IDENTITY(1,1) PRIMARY KEY,
    Pregunta NVARCHAR(500) NOT NULL
);

CREATE TABLE OpcionVARK (
    OpcionID INT IDENTITY(1,1) PRIMARY KEY,
    PreguntaID INT NOT NULL,
    Texto NVARCHAR(255) NOT NULL,
    TipoVARK CHAR(1) NOT NULL CHECK (TipoVARK IN ('V','A','R','K')),
    FOREIGN KEY (PreguntaID) REFERENCES PreguntaVARK(PreguntaID) ON DELETE CASCADE
);

CREATE TABLE RespuestaVARK (
    RespuestaID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    OpcionID INT NOT NULL,
    Fecha DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE,
    FOREIGN KEY (OpcionID) REFERENCES OpcionVARK(OpcionID) ON DELETE CASCADE
);

CREATE TABLE ResultadoVARK (
    ResultadoID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    Visual INT DEFAULT 0,
    Aural INT DEFAULT 0,
    Lectura INT DEFAULT 0,
    Kinestesico INT DEFAULT 0,
    ResultadoFinal NVARCHAR(50),
    Fecha DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE
);

CREATE TABLE PreguntaPersonalidad (
    PreguntaID INT IDENTITY(1,1) PRIMARY KEY,
    Pregunta NVARCHAR(500) NOT NULL
);

CREATE TABLE OpcionPersonalidad (
    OpcionID INT IDENTITY(1,1) PRIMARY KEY,
    PreguntaID INT NOT NULL,
    Texto NVARCHAR(255) NOT NULL,
    Dimension CHAR(1) NOT NULL CHECK (Dimension IN ('E','I','S','N','T','F','J','P')),
    FOREIGN KEY (PreguntaID) REFERENCES PreguntaPersonalidad(PreguntaID) ON DELETE CASCADE
);

CREATE TABLE RespuestaPersonalidad (
    RespuestaID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    OpcionID INT NOT NULL,
    Fecha DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE,
    FOREIGN KEY (OpcionID) REFERENCES OpcionPersonalidad(OpcionID) ON DELETE CASCADE
);

CREATE TABLE ResultadoPersonalidad (
    ResultadoID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    E INT DEFAULT 0, I INT DEFAULT 0,
    S INT DEFAULT 0, N INT DEFAULT 0,
    T INT DEFAULT 0, F INT DEFAULT 0,
    J INT DEFAULT 0, P INT DEFAULT 0,
    TipoMBTI NVARCHAR(10),
    Fecha DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE
);

CREATE TABLE HistorialResultados (
    HistorialID INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioID INT NOT NULL,
    TipoTest NVARCHAR(50) NOT NULL,
    ResultadoID INT,
    Fecha DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UsuarioID) REFERENCES Usuario(UsuarioID) ON DELETE CASCADE
);

CREATE TABLE Contacto (
    ContactoID INT IDENTITY(1,1) PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    Correo NVARCHAR(100) NOT NULL,
    Mensaje NVARCHAR(MAX) NOT NULL,
    Fecha DATETIME DEFAULT GETDATE()
);

GO

-- Datos iniciales: administrador, grupos y reactivos tomados de los PDFs adjuntos.
IF NOT EXISTS (SELECT 1 FROM Usuario WHERE Correo = N'admin@vark.local')
BEGIN
    INSERT INTO Usuario (Nombre, Correo, Password, TipoUsuario, Activo)
    VALUES (
        N'Administrador',
        N'admin@vark.local',
        N'$2a$10$WbBJUrCWqWzgrUtZGHpS3e90.UgnCJ8drVV9xj7oNMRwAifzmTioq',
        N'ADMIN',
        1
    );
END;

DECLARE @GruposSeed TABLE (
    Nombre NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(255) NULL
);

INSERT INTO @GruposSeed (Nombre, Descripcion)
VALUES
(N'1A Desarrollo Web', N'Alumnos de primer grupo de desarrollo web.'),
(N'1B Desarrollo Web', N'Alumnos de segundo grupo de desarrollo web.'),
(N'2A Ingenieria de Software', N'Grupo para seguimiento de resultados VARK y personalidad.'),
(N'3A Sistemas', N'Grupo de alumnos de sistemas.');

INSERT INTO Grupo (Nombre, Descripcion)
SELECT s.Nombre, s.Descripcion
FROM @GruposSeed s
WHERE NOT EXISTS (
    SELECT 1 FROM Grupo g WHERE g.Nombre = s.Nombre
);

DECLARE @VarkSeed TABLE (
    PreguntaOrden INT NOT NULL,
    OpcionOrden INT NOT NULL,
    Pregunta NVARCHAR(500) NOT NULL,
    Texto NVARCHAR(255) NOT NULL,
    TipoVARK CHAR(1) NOT NULL
);

INSERT INTO @VarkSeed (PreguntaOrden, OpcionOrden, Pregunta, Texto, TipoVARK)
VALUES
(1, 1, N'Usted cocinara algo especial para su familia. Usted haria:', N'Preguntar a amigos por sugerencias.', 'A'),
(1, 2, N'Usted cocinara algo especial para su familia. Usted haria:', N'Dar una vista al recetario por ideas de las fotos.', 'V'),
(1, 3, N'Usted cocinara algo especial para su familia. Usted haria:', N'Usar un libro de cocina donde usted sabe hay una buena receta.', 'R'),
(1, 4, N'Usted cocinara algo especial para su familia. Usted haria:', N'Cocinar algo que usted sabe sin la necesidad de instrucciones.', 'K'),
(2, 1, N'Usted escogera alimento en un restaurante o un cafe. Usted haria:', N'Escuchar al mesero o pedir que amigos recomienden opciones.', 'A'),
(2, 2, N'Usted escogera alimento en un restaurante o un cafe. Usted haria:', N'Mirar lo que otros comen o mirar dibujos de cada platillo.', 'V'),
(2, 3, N'Usted escogera alimento en un restaurante o un cafe. Usted haria:', N'Escoger de las descripciones en el menu.', 'R'),
(2, 4, N'Usted escogera alimento en un restaurante o un cafe. Usted haria:', N'Escoger algo que tienes o has tenido antes.', 'K'),
(3, 1, N'Aparte del precio, que mas te influenciaria para comprar un libro de ciencia ficcion:', N'Un amigo habla acerca de el y te lo recomienda.', 'A'),
(3, 2, N'Aparte del precio, que mas te influenciaria para comprar un libro de ciencia ficcion:', N'Tiene historias reales, experiencias y ejemplos.', 'K'),
(3, 3, N'Aparte del precio, que mas te influenciaria para comprar un libro de ciencia ficcion:', N'Leyendo rapidamente partes de el.', 'R'),
(3, 4, N'Aparte del precio, que mas te influenciaria para comprar un libro de ciencia ficcion:', N'El diseno de la pasta es atractivo.', 'V'),
(4, 1, N'Usted ha terminado una competencia o un examen y le gustaria tener alguna retroalimentacion. Te gustaria retroalimentarte:', N'Usando descripciones escritas de los resultados.', 'R'),
(4, 2, N'Usted ha terminado una competencia o un examen y le gustaria tener alguna retroalimentacion. Te gustaria retroalimentarte:', N'Usando ejemplos de lo que usted ha hecho.', 'K'),
(4, 3, N'Usted ha terminado una competencia o un examen y le gustaria tener alguna retroalimentacion. Te gustaria retroalimentarte:', N'Usando graficos que muestran lo que usted ha logrado.', 'V'),
(4, 4, N'Usted ha terminado una competencia o un examen y le gustaria tener alguna retroalimentacion. Te gustaria retroalimentarte:', N'De alguien que habla por usted.', 'A'),
(5, 1, N'Usted tiene un problema con la rodilla. Usted preferiria que el doctor:', N'Use un modelo de plastico y te ensene lo que esta mal.', 'K'),
(5, 2, N'Usted tiene un problema con la rodilla. Usted preferiria que el doctor:', N'Te de una pagina de internet o algo para leer.', 'R'),
(5, 3, N'Usted tiene un problema con la rodilla. Usted preferiria que el doctor:', N'Te describa lo que esta mal.', 'A'),
(5, 4, N'Usted tiene un problema con la rodilla. Usted preferiria que el doctor:', N'Te ensene un diagrama de lo que esta mal.', 'V'),
(6, 1, N'Usted esta a punto de comprar una camara digital o telefono movil. Aparte del precio, que mas influira en tomar tu decision?', N'Probandolo.', 'K'),
(6, 2, N'Usted esta a punto de comprar una camara digital o telefono movil. Aparte del precio, que mas influira en tomar tu decision?', N'Es un diseno moderno y se mira bien.', 'V'),
(6, 3, N'Usted esta a punto de comprar una camara digital o telefono movil. Aparte del precio, que mas influira en tomar tu decision?', N'Leer los detalles acerca de sus caracteristicas.', 'R'),
(6, 4, N'Usted esta a punto de comprar una camara digital o telefono movil. Aparte del precio, que mas influira en tomar tu decision?', N'El vendedor me informa acerca de sus caracteristicas.', 'A'),
(7, 1, N'Usted no esta seguro como se deletrea trascendente o tracendente. Usted que haria?', N'Escribir ambas palabras en un papel y escojo una.', 'K'),
(7, 2, N'Usted no esta seguro como se deletrea trascendente o tracendente. Usted que haria?', N'Pienso como suena cada palabra y escojo una.', 'A'),
(7, 3, N'Usted no esta seguro como se deletrea trascendente o tracendente. Usted que haria?', N'Busco la palabra en un diccionario.', 'R'),
(7, 4, N'Usted no esta seguro como se deletrea trascendente o tracendente. Usted que haria?', N'Veo la palabra en mi mente y escojo segun como la veo.', 'V'),
(8, 1, N'Me gustan paginas de Internet que tienen:', N'Interesantes descripciones escritas, listas y explicaciones.', 'R'),
(8, 2, N'Me gustan paginas de Internet que tienen:', N'Diseno interesante y caracteristicas visuales.', 'V'),
(8, 3, N'Me gustan paginas de Internet que tienen:', N'Cosas que con un click pueda cambiar o examinar.', 'K'),
(8, 4, N'Me gustan paginas de Internet que tienen:', N'Canales donde puedo oir musica, programas de radio o entrevistas.', 'A'),
(9, 1, N'Usted esta planeando unas vacaciones para un grupo. Usted quiere alguna observacion de ellos acerca del plan. Usted que haria:', N'Usa un mapa o pagina de Internet para mostrarles los lugares.', 'V'),
(9, 2, N'Usted esta planeando unas vacaciones para un grupo. Usted quiere alguna observacion de ellos acerca del plan. Usted que haria:', N'Describe algunos de los puntos sobresalientes.', 'A'),
(9, 3, N'Usted esta planeando unas vacaciones para un grupo. Usted quiere alguna observacion de ellos acerca del plan. Usted que haria:', N'Darles una copia del itinerario impreso.', 'R'),
(9, 4, N'Usted esta planeando unas vacaciones para un grupo. Usted quiere alguna observacion de ellos acerca del plan. Usted que haria:', N'Llamarles por telefono o mandar mensaje por correo electronico.', 'K'),
(10, 1, N'Usted esta usando un libro, disco compacto o pagina de Internet para aprender a tomar fotos con su camara digital nueva. Usted le gustaria tener:', N'Una oportunidad de hacer preguntas acerca de la camara y sus caracteristicas.', 'A'),
(10, 2, N'Usted esta usando un libro, disco compacto o pagina de Internet para aprender a tomar fotos con su camara digital nueva. Usted le gustaria tener:', N'Esquemas o diagramas que muestran la camara y la funcion de cada parte.', 'V'),
(10, 3, N'Usted esta usando un libro, disco compacto o pagina de Internet para aprender a tomar fotos con su camara digital nueva. Usted le gustaria tener:', N'Ejemplos de buenas y malas fotos y como mejorarlas.', 'K'),
(10, 4, N'Usted esta usando un libro, disco compacto o pagina de Internet para aprender a tomar fotos con su camara digital nueva. Usted le gustaria tener:', N'Instrucciones escritas claras con listas y puntos sobre que hacer.', 'R'),
(11, 1, N'Usted quiere aprender un programa nuevo, habilidad o juego en una computadora. Usted que hace:', N'Hablar con gente que sabe acerca del programa.', 'A'),
(11, 2, N'Usted quiere aprender un programa nuevo, habilidad o juego en una computadora. Usted que hace:', N'Leer las instrucciones que vienen en el programa.', 'R'),
(11, 3, N'Usted quiere aprender un programa nuevo, habilidad o juego en una computadora. Usted que hace:', N'Seguir los esquemas en el libro que acompana el programa.', 'V'),
(11, 4, N'Usted quiere aprender un programa nuevo, habilidad o juego en una computadora. Usted que hace:', N'Usar los controles o el teclado.', 'K'),
(12, 1, N'Estas ayudando a alguien que quiere ir al aeropuerto, al centro del pueblo o la estacion del ferrocarril. Usted hace:', N'Va con la persona.', 'K'),
(12, 2, N'Estas ayudando a alguien que quiere ir al aeropuerto, al centro del pueblo o la estacion del ferrocarril. Usted hace:', N'Anota las direcciones en un papel sin mapa.', 'R'),
(12, 3, N'Estas ayudando a alguien que quiere ir al aeropuerto, al centro del pueblo o la estacion del ferrocarril. Usted hace:', N'Les dice las direcciones.', 'A'),
(12, 4, N'Estas ayudando a alguien que quiere ir al aeropuerto, al centro del pueblo o la estacion del ferrocarril. Usted hace:', N'Les dibuja un croquis o les da un mapa.', 'V'),
(13, 1, N'Recuerde un momento en su vida en que usted aprendio a hacer algo nuevo. Evite escoger una destreza fisica, como andar en bicicleta. Usted aprendio mejor:', N'Viendo una demostracion.', 'K'),
(13, 2, N'Recuerde un momento en su vida en que usted aprendio a hacer algo nuevo. Evite escoger una destreza fisica, como andar en bicicleta. Usted aprendio mejor:', N'Con instrucciones escritas, en un manual o libro de texto.', 'R'),
(13, 3, N'Recuerde un momento en su vida en que usted aprendio a hacer algo nuevo. Evite escoger una destreza fisica, como andar en bicicleta. Usted aprendio mejor:', N'Escuchando a alguien explicarlo o haciendo preguntas.', 'A'),
(13, 4, N'Recuerde un momento en su vida en que usted aprendio a hacer algo nuevo. Evite escoger una destreza fisica, como andar en bicicleta. Usted aprendio mejor:', N'Con esquemas y diagramas o pistas visuales.', 'V'),
(14, 1, N'Usted prefiere un maestro o conferencista que use:', N'Demostraciones, modelos o sesiones practicas.', 'K'),
(14, 2, N'Usted prefiere un maestro o conferencista que use:', N'Folletos, libros o lecturas.', 'R'),
(14, 3, N'Usted prefiere un maestro o conferencista que use:', N'Diagramas, esquemas o graficos.', 'V'),
(14, 4, N'Usted prefiere un maestro o conferencista que use:', N'Preguntas y respuestas, platicas y oradores invitados.', 'A'),
(15, 1, N'Un grupo de turistas quiere aprender acerca de parques o reservas naturales en su area. Usted:', N'Los acompana a un parque o reserva natural.', 'K'),
(15, 2, N'Un grupo de turistas quiere aprender acerca de parques o reservas naturales en su area. Usted:', N'Les da un libro o folleto acerca de parques o reservas naturales.', 'R'),
(15, 3, N'Un grupo de turistas quiere aprender acerca de parques o reservas naturales en su area. Usted:', N'Les da una platica acerca de parques o reservas naturales.', 'A'),
(15, 4, N'Un grupo de turistas quiere aprender acerca de parques o reservas naturales en su area. Usted:', N'Les muestra imagenes de Internet, fotos o libros con dibujos.', 'V'),
(16, 1, N'Usted tiene que hacer un discurso para una conferencia u ocasion especial. Usted hace:', N'Escribir el discurso y aprenderselo leyendolo varias veces.', 'R'),
(16, 2, N'Usted tiene que hacer un discurso para una conferencia u ocasion especial. Usted hace:', N'Reunir muchos ejemplos e historias para hacer el discurso verdadero y practico.', 'K'),
(16, 3, N'Usted tiene que hacer un discurso para una conferencia u ocasion especial. Usted hace:', N'Escribir algunas palabras claves y practicar el discurso repetidas veces.', 'A'),
(16, 4, N'Usted tiene que hacer un discurso para una conferencia u ocasion especial. Usted hace:', N'Hacer diagramas o esquemas que te ayuden a explicar las cosas.', 'V');

INSERT INTO PreguntaVARK (Pregunta)
SELECT q.Pregunta
FROM (
    SELECT PreguntaOrden, Pregunta
    FROM @VarkSeed
    GROUP BY PreguntaOrden, Pregunta
) q
WHERE NOT EXISTS (SELECT 1 FROM PreguntaVARK p WHERE p.Pregunta = q.Pregunta)
ORDER BY q.PreguntaOrden;

INSERT INTO OpcionVARK (PreguntaID, Texto, TipoVARK)
SELECT p.PreguntaID, s.Texto, s.TipoVARK
FROM @VarkSeed s
INNER JOIN PreguntaVARK p ON p.Pregunta = s.Pregunta
WHERE NOT EXISTS (
    SELECT 1
    FROM OpcionVARK o
    WHERE o.PreguntaID = p.PreguntaID
      AND o.Texto = s.Texto
      AND o.TipoVARK = s.TipoVARK
)
ORDER BY s.PreguntaOrden, s.OpcionOrden;

DECLARE @PersonalidadSeed TABLE (
    PreguntaOrden INT NOT NULL,
    OpcionOrden INT NOT NULL,
    Pregunta NVARCHAR(500) NOT NULL,
    Texto NVARCHAR(255) NOT NULL,
    Dimension CHAR(1) NOT NULL
);

INSERT INTO @PersonalidadSeed (PreguntaOrden, OpcionOrden, Pregunta, Texto, Dimension)
VALUES
(1, 1, N'En tu energia y actitud vital, te describes mejor como:', N'Emprendedor y entusiasta.', 'E'),
(1, 2, N'En tu energia y actitud vital, te describes mejor como:', N'Reservado.', 'I'),
(2, 1, N'Ante una actividad, sueles:', N'Actuar y luego pensar.', 'E'),
(2, 2, N'Ante una actividad, sueles:', N'Pensar y luego actuar.', 'I'),
(3, 1, N'Al pensar, normalmente:', N'Piensas en voz alta.', 'E'),
(3, 2, N'Al pensar, normalmente:', N'Piensas en voz baja.', 'I'),
(4, 1, N'Tu nivel de energia suele ser:', N'Tienes mucha energia.', 'E'),
(4, 2, N'Tu nivel de energia suele ser:', N'Energia tranquila.', 'I'),
(5, 1, N'Cuando trabajas, prefieres:', N'Hacer varias cosas a la vez.', 'E'),
(5, 2, N'Cuando trabajas, prefieres:', N'Concentrarte en una cosa.', 'I'),
(6, 1, N'En la conversacion, tiendes a:', N'Hablar mas que escuchar.', 'E'),
(6, 2, N'En la conversacion, tiendes a:', N'Escuchar mas que hablar.', 'I'),
(7, 1, N'Socialmente, eres:', N'Facil de conocer.', 'E'),
(7, 2, N'Socialmente, eres:', N'De vida muy privada.', 'I'),
(8, 1, N'Tu concentracion suele ser:', N'Puedes distraerte con facilidad.', 'E'),
(8, 2, N'Tu concentracion suele ser:', N'Gran capacidad de concentracion.', 'I'),
(9, 1, N'En tu entorno, prefieres:', N'Rodearte de gente.', 'E'),
(9, 2, N'En tu entorno, prefieres:', N'Sentirte a gusto a solas.', 'I'),
(10, 1, N'Al manejar informacion, confias mas en:', N'La experiencia propia.', 'S'),
(10, 2, N'Al manejar informacion, confias mas en:', N'Tus instintos.', 'N'),
(11, 1, N'Tu forma de ver el entorno es mas:', N'Realista; ves lo que es.', 'S'),
(11, 2, N'Tu forma de ver el entorno es mas:', N'Imaginativa; ves lo que podria ser.', 'N'),
(12, 1, N'Al aprender, prefieres:', N'Utilizar destrezas ya aprendidas.', 'S'),
(12, 2, N'Al aprender, prefieres:', N'Desarrollar nuevas destrezas.', 'N'),
(13, 1, N'Con instrucciones, prefieres:', N'Instrucciones detalladas.', 'S'),
(13, 2, N'Con instrucciones, prefieres:', N'Descubrir las cosas por ti mismo.', 'N'),
(14, 1, N'Al observar, tiendes a:', N'Ver detalles y recordar hechos.', 'S'),
(14, 2, N'Al observar, tiendes a:', N'Percibir cualquier cosa nueva o diferente.', 'N'),
(15, 1, N'En soluciones, admiras mas:', N'Soluciones practicas.', 'S'),
(15, 2, N'En soluciones, admiras mas:', N'Ideas creativas.', 'N'),
(16, 1, N'Tu atencion se concentra en:', N'Hechos especificos.', 'S'),
(16, 2, N'Tu atencion se concentra en:', N'Ideas y vision de conjunto.', 'N'),
(17, 1, N'Tu ritmo de trabajo es mas:', N'Uniforme.', 'S'),
(17, 2, N'Tu ritmo de trabajo es mas:', N'En rafagas de energia.', 'N'),
(18, 1, N'Tu orientacion temporal es:', N'Vivir en el aqui y ahora.', 'S'),
(18, 2, N'Tu orientacion temporal es:', N'Pensar en las implicaciones futuras.', 'N'),
(19, 1, N'Al evaluar a otros, tiendes a:', N'Ver defectos ajenos.', 'T'),
(19, 2, N'Al evaluar a otros, tiendes a:', N'Ver cualidades ajenas.', 'F'),
(20, 1, N'Para convencerte, pesa mas:', N'La logica.', 'T'),
(20, 2, N'Para convencerte, pesa mas:', N'Tus sensaciones.', 'F'),
(21, 1, N'En tu trato, aparentas ser:', N'Frio y reservado.', 'T'),
(21, 2, N'En tu trato, aparentas ser:', N'Calido y amistoso.', 'F'),
(22, 1, N'Al decidir, priorizas:', N'Decisiones objetivas.', 'T'),
(22, 2, N'Al decidir, priorizas:', N'Valores y sensaciones.', 'F'),
(23, 1, N'Cuando ocurre algo, tiendes a:', N'No tomar las cosas personalmente.', 'T'),
(23, 2, N'Cuando ocurre algo, tiendes a:', N'Tomar muchas cosas personalmente.', 'F'),
(24, 1, N'Tu motivacion principal suele ser:', N'Las metas.', 'T'),
(24, 2, N'Tu motivacion principal suele ser:', N'El reconocimiento.', 'F'),
(25, 1, N'Tu comunicacion suele ser:', N'Honesta y directa.', 'T'),
(25, 2, N'Tu comunicacion suele ser:', N'Diplomatica y con mucho tacto.', 'F'),
(26, 1, N'En tus valores, priorizas:', N'La honestidad y la justicia.', 'T'),
(26, 2, N'En tus valores, priorizas:', N'La armonia y la compasion.', 'F'),
(27, 1, N'En una discusion, tiendes a:', N'Argumentar o debatir por diversion.', 'T'),
(27, 2, N'En una discusion, tiendes a:', N'Evitar discusiones y conflictos.', 'F'),
(28, 1, N'Al organizarte, prefieres:', N'Trabajar primero, jugar despues.', 'J'),
(28, 2, N'Al organizarte, prefieres:', N'Jugar primero, trabajar despues.', 'P'),
(29, 1, N'En proyectos, prefieres:', N'Terminar proyectos.', 'J'),
(29, 2, N'En proyectos, prefieres:', N'Empezar proyectos.', 'P'),
(30, 1, N'Con agendas, te sientes:', N'A gusto llevando tus agendas.', 'J'),
(30, 2, N'Con agendas, te sientes:', N'Con libertad y espontaneidad.', 'P'),
(31, 1, N'Al decidir, te gusta:', N'Tomar decisiones.', 'J'),
(31, 2, N'Al decidir, te gusta:', N'Posponer algunas decisiones, si puedes.', 'P'),
(32, 1, N'Respecto al tiempo, eres:', N'Puntual y atento al tiempo.', 'J'),
(32, 2, N'Respecto al tiempo, eres:', N'Menos consciente del tiempo o impuntual.', 'P'),
(33, 1, N'Con planes, prefieres:', N'Hacer y atenerte a planes.', 'J'),
(33, 2, N'Con planes, prefieres:', N'Flexibilidad en los planes.', 'P'),
(34, 1, N'En tus opciones, prefieres:', N'Que las cosas se decidan.', 'J'),
(34, 2, N'En tus opciones, prefieres:', N'Tener opciones abiertas.', 'P'),
(35, 1, N'Tu estilo suele ser:', N'Serio y convencional.', 'J'),
(35, 2, N'Tu estilo suele ser:', N'Relajado y poco convencional.', 'P'),
(36, 1, N'Ante las reglas, tiendes a:', N'Justificar la mayoria de las reglas.', 'J'),
(36, 2, N'Ante las reglas, tiendes a:', N'Cuestionar muchas reglas.', 'P');

INSERT INTO PreguntaPersonalidad (Pregunta)
SELECT q.Pregunta
FROM (
    SELECT PreguntaOrden, Pregunta
    FROM @PersonalidadSeed
    GROUP BY PreguntaOrden, Pregunta
) q
WHERE NOT EXISTS (SELECT 1 FROM PreguntaPersonalidad p WHERE p.Pregunta = q.Pregunta)
ORDER BY q.PreguntaOrden;

INSERT INTO OpcionPersonalidad (PreguntaID, Texto, Dimension)
SELECT p.PreguntaID, s.Texto, s.Dimension
FROM @PersonalidadSeed s
INNER JOIN PreguntaPersonalidad p ON p.Pregunta = s.Pregunta
WHERE NOT EXISTS (
    SELECT 1
    FROM OpcionPersonalidad o
    WHERE o.PreguntaID = p.PreguntaID
      AND o.Texto = s.Texto
      AND o.Dimension = s.Dimension
)
ORDER BY s.PreguntaOrden, s.OpcionOrden;

GO

SELECT @@SERVERNAME AS Servidor;
