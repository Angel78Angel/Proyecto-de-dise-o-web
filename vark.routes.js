import { Router } from "express";
import { ContactoController } from "../controllers/contacto.controller.js";
import { requireAdmin } from "../middleware/auth.js";

export const contactoRouter = Router();
const controller = new ContactoController();

contactoRouter.post("/", controller.create);
contactoRouter.get("/", requireAdmin, controller.index);
contactoRouter.get("/:id", requireAdmin, controller.show);
contactoRouter.put("/:id", requireAdmin, controller.update);
contactoRouter.delete("/:id", requireAdmin, controller.destroy);
