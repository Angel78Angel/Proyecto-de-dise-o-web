import { ContactoService } from "../services/contacto.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export class ContactoController {
  constructor(service = new ContactoService()) {
    this.service = service;
  }

  create = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.crear(req.body));
  });

  index = asyncHandler(async (req, res) => {
    res.json(await this.service.listar(req.query));
  });

  show = asyncHandler(async (req, res) => {
    res.json(await this.service.obtener(req.params.id));
  });

  update = asyncHandler(async (req, res) => {
    res.json(await this.service.actualizar(req.params.id, req.body));
  });

  destroy = asyncHandler(async (req, res) => {
    res.json(await this.service.eliminar(req.params.id));
  });
}
