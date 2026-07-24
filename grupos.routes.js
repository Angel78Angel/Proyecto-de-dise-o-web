import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

function tokenFrom(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

export async function authenticate(req, res, next) {
  const token = tokenFrom(req);

  if (!token) {
    return res.status(401).json({ message: "Sesion requerida." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
    const usuario = await prisma.usuario.findFirst({
      where: { UsuarioID: Number(payload.id), Activo: true },
      select: {
        UsuarioID: true,
        Nombre: true,
        Correo: true,
        TipoUsuario: true,
        Activo: true
      }
    });

    if (!usuario) {
      return res.status(401).json({ message: "Sesion invalida o usuario inactivo." });
    }

    req.user = {
      id: usuario.UsuarioID,
      nombre: usuario.Nombre,
      correo: usuario.Correo,
      rol: usuario.TipoUsuario
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Sesion invalida o expirada." });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Sesion requerida." });
    }

    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ message: "No tienes permisos para esta accion." });
    }

    return next();
  };
}

export const requireAdmin = [authenticate, requireRole("ADMIN")];
export const requireAlumno = [authenticate, requireRole("ALUMNO", "ADMIN")];
