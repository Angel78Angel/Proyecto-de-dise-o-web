import { Router } from "express";
import { VarkController } from "../controllers/vark.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

export const varkRouter = Router();
const controller = new VarkController();

varkRouter.get("/preguntas", controller.preguntas);
varkRouter.get("/preguntas/:id", controller.pregunta);
varkRouter.post("/preguntas", requireAdmin, controller.createPregunta);
varkRouter.put("/preguntas/:id", requireAdmin, controller.updatePregunta);
varkRouter.delete("/preguntas/:id", requireAdmin, controller.deletePregunta);

varkRouter.post("/preguntas/:preguntaId/opciones", requireAdmin, controller.createOpcion);
varkRouter.put("/opciones/:id", requireAdmin, controller.updateOpcion);
varkRouter.delete("/opciones/:id", requireAdmin, controller.deleteOpcion);

varkRouter.post("/responder", authenticate, controller.responder);

varkRouter.get("/respuestas", requireAdmin, controller.respuestas);
varkRouter.post("/respuestas", requireAdmin, controller.createRespuesta);
varkRouter.put("/respuestas/:id", requireAdmin, controller.updateRespuesta);
varkRouter.delete("/respuestas/:id", requireAdmin, controller.deleteRespuesta);

varkRouter.get("/resultados", requireAdmin, controller.resultados);
varkRouter.post("/resultados", requireAdmin, controller.createResultado);
varkRouter.put("/resultados/:id", requireAdmin, controller.updateResultado);
varkRouter.delete("/resultados/:id", requireAdmin, controller.deleteResultado);
