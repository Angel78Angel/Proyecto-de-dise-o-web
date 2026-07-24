import { UsuariosService } from "../services/usuarios.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export class UsuariosController {
  constructor(service = new UsuariosService()) {
    this.service = service;
  }

  index = asyncHandler(async (req, res) => {
    res.json(await this.service.list(req.query));
  });

  show = asyncHandler(async (req, res) => {
    res.json(await this.service.get(req.params.id));
  });

  create = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.create(req.body));
  });

  update = asyncHandler(async (req, res) => {
    res.json(await this.service.update(req.params.id, req.body));
  });

  destroy = asyncHandler(async (req, res) => {
    res.json(await this.service.remove(req.params.id, req.query));
  });
}
