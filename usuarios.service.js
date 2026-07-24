import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { api } from "./routes/api.js";

const app = express();
const port = Number(process.env.PORT || 3000);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.join(projectRoot, "public");

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(express.static(publicDir));

app.use("/api", api);

// ADMIN
app.get("/admin", (_req, res) => {
  res.sendFile(path.join(publicDir, "admin", "index.html"));
});

// FIX EXPRESS ROUTE
app.get("/admin/:path(*)", (_req, res) => {
  res.sendFile(path.join(publicDir, "admin", "index.html"));
});

// 404
app.use((_req, res) => {
  res.status(404).json({
    message: "Ruta no encontrada."
  });
});

// MANEJO DE ERRORES
app.use((err, _req, res, _next) => {
  console.error(err);

  const prismaCode = err.code || err.errorCode;

  const isPrismaConnectionError =
    err.name === "PrismaClientInitializationError" ||
    /Can't reach database server|Timed out|ECONNREFUSED|ENOTFOUND/i.test(
      err.message || ""
    );

  const prismaStatus = {
    P1001: 503,
    P1002: 503,
    P1003: 503,
    P2002: 409,
    P2003: 400,
    P2024: 503,
    P2025: 404
  }[prismaCode];

  const prismaMessage = {
    P1001:
      "No se pudo conectar con SQL Server. Verifica el servidor y DATABASE_URL.",
    P1002:
      "SQL Server tardó demasiado en responder.",
    P1003:
      "La base de datos no existe.",
    P2002:
      "Ya existe un registro con esos datos.",
    P2003:
      "Error de relación entre tablas.",
    P2024:
      "No hay conexiones disponibles.",
    P2025:
      "Registro no encontrado."
  }[prismaCode];

  const status =
    err.status ||
    prismaStatus ||
    (isPrismaConnectionError
      ? 503
      : err instanceof SyntaxError
      ? 400
      : 500);

  const message =
    prismaMessage ||
    (isPrismaConnectionError
      ? "No se pudo conectar con SQL Server."
      : err.message || "Ocurrió un error inesperado.");

  res.status(status).json({
    message,
    details: err.details || err.issues || undefined
  });
});

// INICIAR SERVIDOR
app.listen(port, () => {
  console.log(`Servidor listo en http://localhost:${port}`);
});