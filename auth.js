import { PersonalidadService } from "../services/personalidad.service.js";
import { asyncHandler } from "../utils/async-handler.js";
import { HttpError } from "../utils/http-error.js";

export class PersonalidadController {
  constructor(service = new PersonalidadService()) {
    this.service = service;
  }

  preguntas = asyncHandler(async (_req, res) => {
    res.json(await this.service.listPreguntas());
  });

  pregunta = asyncHandler(async (req, res) => {
    res.json(await this.service.getPregunta(req.params.id));
  });

  createPregunta = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.createPregunta(req.body));
  });

  updatePregunta = asyncHandler(async (req, res) => {
    res.json(await this.service.updatePregunta(req.params.id, req.body));
  });

  deletePregunta = asyncHandler(async (req, res) => {
    res.json(await this.service.removePregunta(req.params.id));
  });

  createOpcion = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.createOpcion(req.params.preguntaId, req.body));
  });

  updateOpcion = asyncHandler(async (req, res) => {
    res.json(await this.service.updateOpcion(req.params.id, req.body));
  });

  deleteOpcion = asyncHandler(async (req, res) => {
    res.json(await this.service.removeOpcion(req.params.id));
  });

  responder = asyncHandler(async (req, res) => {
    if (req.user.rol !== "ALUMNO" && req.user.rol !== "ADMIN") {
      throw new HttpError(403, "Solo alumnos autenticados pueden responder tests.");
    }
    const usuarioId = req.user.rol === "ADMIN" && req.body.UsuarioID ? req.body.UsuarioID : req.user.id;
    res.status(201).json(await this.service.responder(usuarioId, req.body.respuestas || []));
  });

  respuestas = asyncHandler(async (req, res) => {
    res.json(await this.service.listRespuestas(req.query));
  });

  createRespuesta = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.createRespuesta(req.body));
  });

  updateRespuesta = asyncHandler(async (req, res) => {
    res.json(await this.service.updateRespuesta(req.params.id, req.body));
  });

  deleteRespuesta = asyncHandler(async (req, res) => {
    res.json(await this.service.removeRespuesta(req.params.id));
  });

  resultados = asyncHandler(async (req, res) => {
    res.json(await this.service.listResultados(req.query));
  });

  createResultado = asyncHandler(async (req, res) => {
    res.status(201).json(await this.service.createResultado(req.body));
  });

  updateResultado = asyncHandler(async (req, res) => {
    res.json(await this.service.updateResultado(req.params.id, req.body));
  });

  deleteResultado = asyncHandler(async (req, res) => {
    res.json(await this.service.removeResultado(req.params.id));
  });
}
