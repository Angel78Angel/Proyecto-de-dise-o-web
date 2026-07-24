import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({ log: [] });

try {
  const usuarios = await prisma.usuario.count();
  const grupos = await prisma.grupo.count();
  const preguntasVark = await prisma.preguntaVARK.count();
  const preguntasPersonalidad = await prisma.preguntaPersonalidad.count();

  console.log("Base de datos disponible.");
  console.log(`Usuarios: ${usuarios}`);
  console.log(`Grupos: ${grupos}`);
  console.log(`Preguntas VARK: ${preguntasVark}`);
  console.log(`Preguntas personalidad: ${preguntasPersonalidad}`);
} catch (error) {
  console.error("No se pudo conectar con la base de datos.");
  console.error(error.message);
  console.error("Revisa que SQL Server este iniciado y que DATABASE_URL en .env apunte al servidor correcto.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
