generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlserver"
  url      = env("DATABASE_URL")
}

model Usuario {
  UsuarioID                 Int                       @id @default(autoincrement())
  Nombre                    String                    @db.NVarChar(100)
  Correo                    String                    @unique @db.NVarChar(100)
  Password                  String                    @db.NVarChar(255)
  TipoUsuario               String                    @db.NVarChar(20)
  Activo                    Boolean?                  @default(true)
  FechaRegistro             DateTime?                 @default(now()) @db.DateTime
  grupos                    UsuarioGrupo[]
  respuestasVARK            RespuestaVARK[]
  resultadosVARK            ResultadoVARK[]
  respuestasPersonalidad    RespuestaPersonalidad[]
  resultadosPersonalidad    ResultadoPersonalidad[]
  historiales               HistorialResultados[]
}

model Grupo {
  GrupoID     Int            @id @default(autoincrement())
  Nombre      String         @db.NVarChar(100)
  Descripcion String?        @db.NVarChar(255)
  usuarios    UsuarioGrupo[]
}

model UsuarioGrupo {
  UsuarioGrupoID Int     @id @default(autoincrement())
  UsuarioID      Int
  GrupoID        Int
  usuario        Usuario @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
  grupo          Grupo   @relation(fields: [GrupoID], references: [GrupoID], onDelete: Cascade)
}

model PreguntaVARK {
  PreguntaID Int          @id @default(autoincrement())
  Pregunta   String       @db.NVarChar(500)
  opciones   OpcionVARK[]
}

model OpcionVARK {
  OpcionID   Int             @id @default(autoincrement())
  PreguntaID Int
  Texto      String          @db.NVarChar(255)
  TipoVARK   String          @db.Char(1)
  pregunta   PreguntaVARK    @relation(fields: [PreguntaID], references: [PreguntaID], onDelete: Cascade)
  respuestas RespuestaVARK[]
}

model RespuestaVARK {
  RespuestaID Int        @id @default(autoincrement())
  UsuarioID   Int
  OpcionID    Int
  Fecha       DateTime?  @default(now()) @db.DateTime
  usuario     Usuario    @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
  opcion      OpcionVARK @relation(fields: [OpcionID], references: [OpcionID], onDelete: Cascade)
}

model ResultadoVARK {
  ResultadoID    Int       @id @default(autoincrement())
  UsuarioID      Int
  Visual         Int?      @default(0)
  Aural          Int?      @default(0)
  Lectura        Int?      @default(0)
  Kinestesico    Int?      @default(0)
  ResultadoFinal String?   @db.NVarChar(50)
  Fecha          DateTime? @default(now()) @db.DateTime
  usuario        Usuario   @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
}

model PreguntaPersonalidad {
  PreguntaID Int                   @id @default(autoincrement())
  Pregunta   String                @db.NVarChar(500)
  opciones   OpcionPersonalidad[]
}

model OpcionPersonalidad {
  OpcionID   Int                       @id @default(autoincrement())
  PreguntaID Int
  Texto      String                    @db.NVarChar(255)
  Dimension  String                    @db.Char(1)
  pregunta   PreguntaPersonalidad      @relation(fields: [PreguntaID], references: [PreguntaID], onDelete: Cascade)
  respuestas RespuestaPersonalidad[]
}

model RespuestaPersonalidad {
  RespuestaID Int                 @id @default(autoincrement())
  UsuarioID   Int
  OpcionID    Int
  Fecha       DateTime?           @default(now()) @db.DateTime
  usuario     Usuario             @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
  opcion      OpcionPersonalidad  @relation(fields: [OpcionID], references: [OpcionID], onDelete: Cascade)
}

model ResultadoPersonalidad {
  ResultadoID Int       @id @default(autoincrement())
  UsuarioID   Int
  E           Int?      @default(0)
  I           Int?      @default(0)
  S           Int?      @default(0)
  N           Int?      @default(0)
  T           Int?      @default(0)
  F           Int?      @default(0)
  J           Int?      @default(0)
  P           Int?      @default(0)
  TipoMBTI    String?   @db.NVarChar(10)
  Fecha       DateTime? @default(now()) @db.DateTime
  usuario     Usuario   @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
}

model HistorialResultados {
  HistorialID Int       @id @default(autoincrement())
  UsuarioID   Int
  TipoTest    String    @db.NVarChar(50)
  ResultadoID Int?
  Fecha       DateTime? @default(now()) @db.DateTime
  usuario     Usuario   @relation(fields: [UsuarioID], references: [UsuarioID], onDelete: Cascade)
}

model Contacto {
  ContactoID Int       @id @default(autoincrement())
  Nombre     String    @db.NVarChar(100)
  Correo     String    @db.NVarChar(100)
  Mensaje    String    @db.NVarChar(Max)
  Fecha      DateTime? @default(now()) @db.DateTime
}
