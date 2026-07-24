import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { hashPassword, verifyPassword } from "../utils/hash.js";
import { HttpError } from "../utils/http-error.js";
import { sanitizeUsuario } from "./usuarios.service.js";

function signToken(usuario) {
  return jwt.sign(
    {
      id: usuario.UsuarioID,
      correo: usuario.Correo,
      rol: usuario.TipoUsuario
    },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
}

export class AuthService {
  async register(data) {
    if (!data.Nombre || !data.Correo || !data.Password) {
      throw new HttpError(400, "Nombre, Correo y Password son obligatorios.");
    }

    const existing = await prisma.usuario.findUnique({
      where: { Correo: String(data.Correo).trim().toLowerCase() }
    });
    if (existing) throw new HttpError(409, "El correo ya esta registrado.");

    const passwordHash = await hashPassword(data.Password);
    const usuario = await prisma.$transaction(async (tx) => {
      const created = await tx.usuario.create({
        data: {
          Nombre: String(data.Nombre).trim(),
          Correo: String(data.Correo).trim().toLowerCase(),
          Password: passwordHash,
          TipoUsuario: "ALUMNO",
          Activo: true
        }
      });

      if (data.GrupoID) {
        await tx.usuarioGrupo.create({
          data: {
            UsuarioID: created.UsuarioID,
            GrupoID: Number(data.GrupoID)
          }
        });
      }

      return tx.usuario.findUnique({
        where: { UsuarioID: created.UsuarioID },
        include: { grupos: { include: { grupo: true } } }
      });
    });

    return {
      token: signToken(usuario),
      usuario: sanitizeUsuario(usuario)
    };
  }

  async login(correo, password) {
    if (!correo || !password) {
      throw new HttpError(400, "Correo y Password son obligatorios.");
    }

    const usuario = await prisma.usuario.findUnique({
      where: { Correo: String(correo || "").trim().toLowerCase() },
      include: { grupos: { include: { grupo: true } } }
    });

    if (!usuario || usuario.Activo === false) {
      throw new HttpError(401, "Credenciales invalidas.");
    }

    const ok = await verifyPassword(password, usuario.Password);
    if (!ok) throw new HttpError(401, "Credenciales invalidas.");

    return {
      token: signToken(usuario),
      usuario: sanitizeUsuario(usuario)
    };
  }

  async adminLogin(correo, password) {
    const session = await this.login(correo, password);
    if (session.usuario.TipoUsuario !== "ADMIN") {
      throw new HttpError(403, "Este acceso es solo para administradores.");
    }
    return session;
  }

  async me(usuarioId) {
    const usuario = await prisma.usuario.findUnique({
      where: { UsuarioID: Number(usuarioId) },
      include: { grupos: { include: { grupo: true } } }
    });
    return sanitizeUsuario(usuario);
  }
}
