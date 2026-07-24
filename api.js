import { ResultadosService } from "../services/resultados.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export class ResultadosController {
  constructor(service = new ResultadosService()) {
    this.service = service;
  }

  buscar = asyncHandler(async (req, res) => {
    const filters = req.user.rol === "ADMIN"
      ? req.query
      : { ...req.query, usuarioId: req.user.id };
    res.json(await this.service.buscar(filters));
  });

  mios = asyncHandler(async (req, res) => {
    res.json(await this.service.mios(req.user.id));
  });

  dashboard = asyncHandler(async (_req, res) => {
    res.json(await this.service.dashboard());
  });

  reportes = asyncHandler(async (req, res) => {
    res.json(await this.service.reportesDatos(req.query));
  });
}
