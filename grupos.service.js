import { Router } from "express";
import { ResultadosController } from "../controllers/resultados.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

export const resultadosRouter = Router();
const controller = new ResultadosController();

resultadosRouter.get("/", authenticate, controller.buscar);
resultadosRouter.get("/mios", authenticate, controller.mios);
resultadosRouter.get("/reportes", requireAdmin, controller.reportes);
