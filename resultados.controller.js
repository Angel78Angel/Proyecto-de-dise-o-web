import { AuthService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/async-handler.js";

export class AuthController {
  constructor(service = new AuthService()) {
    this.service = service;
  }

  register = asyncHandler(async (req, res) => {
    const session = await this.service.register(req.body);
    res.status(201).json(session);
  });

  login = asyncHandler(async (req, res) => {
    const { correo, email, usuario, password } = req.body;
    const session = await this.service.login(correo || email || usuario, password);
    res.json(session);
  });

  adminLogin = asyncHandler(async (req, res) => {
    const { correo, email, usuario, password } = req.body;
    const session = await this.service.adminLogin(correo || email || usuario, password);
    res.json(session);
  });

  me = asyncHandler(async (req, res) => {
    res.json(await this.service.me(req.user.id));
  });
}
