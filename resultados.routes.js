import { Router } from "express";
import { authRouter } from "./auth.routes.js";
import { usuariosRouter } from "./usuarios.routes.js";
import { gruposRouter } from "./grupos.routes.js";
import { varkRouter } from "./vark.routes.js";
import { personalidadRouter } from "./personalidad.routes.js";
import { resultadosRouter } from "./resultados.routes.js";
import { dashboardRouter } from "./dashboard.routes.js";
import { contactoRouter } from "./contacto.routes.js";
import { prisma } from "../config/prisma.js";

export const api = Router();

api.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1 AS ok`;
    res.json({ ok: true, service: "VARK_Personalidad", database: "ok" });
  } catch {
    res.status(503).json({
      ok: false,
      service: "VARK_Personalidad",
      database: "unavailable",
      message: "Servidor iniciado, pero SQL Server no esta disponible."
    });
  }
});

api.use("/auth", authRouter);
api.use("/usuarios", usuariosRouter);
api.use("/grupos", gruposRouter);
api.use("/vark", varkRouter);
api.use("/personalidad", personalidadRouter);
api.use("/resultados", resultadosRouter);
api.use("/dashboard", dashboardRouter);
api.use("/contacto", contactoRouter);
