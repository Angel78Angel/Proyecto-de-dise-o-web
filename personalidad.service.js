import { Router } from "express";
import { UsuariosController } from "../controllers/usuarios.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const usuariosRouter = Router();
const controller = new UsuariosController();

usuariosRouter.use(requireAdmin);
usuariosRouter.get("/", controller.index);
usuariosRouter.post("/", controller.create);
usuariosRouter.get("/:id", controller.show);
usuariosRouter.put("/:id", controller.update);
usuariosRouter.delete("/:id", controller.destroy);
