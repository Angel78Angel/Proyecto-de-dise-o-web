import { Router } from "express";
import { PersonalidadController } from "../controllers/personalidad.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

export const personalidadRouter = Router();
const controller = new PersonalidadController();

personalidadRouter.get("/preguntas", controller.preguntas);
personalidadRouter.get("/preguntas/:id", controller.pregunta);
personalidadRouter.post("/preguntas", requireAdmin, controller.createPregunta);
personalidadRouter.put("/preguntas/:id", requireAdmin, controller.updatePregunta);
personalidadRouter.delete("/preguntas/:id", requireAdmin, controller.deletePregunta);

personalidadRouter.post("/preguntas/:preguntaId/opciones", requireAdmin, controller.createOpcion);
personalidadRouter.put("/opciones/:id", requireAdmin, controller.updateOpcion);
personalidadRouter.delete("/opciones/:id", requireAdmin, controller.deleteOpcion);

personalidadRouter.post("/responder", authenticate, controller.responder);

personalidadRouter.get("/respuestas", requireAdmin, controller.respuestas);
personalidadRouter.post("/respuestas", requireAdmin, controller.createRespuesta);
personalidadRouter.put("/respuestas/:id", requireAdmin, controller.updateRespuesta);
personalidadRouter.delete("/respuestas/:id", requireAdmin, controller.deleteRespuesta);

personalidadRouter.get("/resultados", requireAdmin, controller.resultados);
personalidadRouter.post("/resultados", requireAdmin, controller.createResultado);
personalidadRouter.put("/resultados/:id", requireAdmin, controller.updateResultado);
personalidadRouter.delete("/resultados/:id", requireAdmin, controller.deleteResultado);
