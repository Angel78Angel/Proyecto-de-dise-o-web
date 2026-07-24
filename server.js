import { Router } from "express";
import { ResultadosController } from "../controllers/resultados.controller.js";

export const dashboardRouter = Router();
const controller = new ResultadosController();

dashboardRouter.get("/", controller.dashboard);
