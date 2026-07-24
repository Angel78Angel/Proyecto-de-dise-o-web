import { GruposService } from "../services/grupos.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export class GruposController {
  constructor(service = new GruposService()) {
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
    res.json(await this.service.remove(req.params.id));
  });

  assignUsuario = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.assignUsuario(req.params.id, req.params.usuarioId));
  });

  unassignUsuario = asyncHandler(async (req, res) => {
    res.json(await this.service.unassignUsuario(req.params.id, req.params.usuarioId));
  });

  replaceUsuarios = asyncHandler(async (req, res) => {
    res.json(await this.service.replaceUsuarios(req.params.id, req.body.UsuarioIDs || []));
  });
}
