import { Router } from "express";
import { GruposController } from "../controllers/grupos.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const gruposRouter = Router();
const controller = new GruposController();

gruposRouter.get("/", controller.index);
gruposRouter.get("/:id", controller.show);
gruposRouter.post("/", requireAdmin, controller.create);
gruposRouter.put("/:id", requireAdmin, controller.update);
gruposRouter.delete("/:id", requireAdmin, controller.destroy);
gruposRouter.put("/:id/usuarios", requireAdmin, controller.replaceUsuarios);
gruposRouter.post("/:id/usuarios/:usuarioId", requireAdmin, controller.assignUsuario);
gruposRouter.delete("/:id/usuarios/:usuarioId", requireAdmin, controller.unassignUsuario);
