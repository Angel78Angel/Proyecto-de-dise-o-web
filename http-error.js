import { prisma } from "../config/prisma.js";
import { HttpError, notFound } from "../utils/http-error.js";
import { sanitizeUsuario } from "./usuarios.service.js";

function grupoInclude() {
  return {
    usuarios: {
      include: { usuario: true },
      orderBy: { UsuarioGrupoID: "asc" }
    },
    _count: { select: { usuarios: true } }
  };
}

function normalizeGrupo(grupo) {
  if (!grupo) return null;
  const { usuarios, ...rest } = grupo;
  return {
    ...rest,
    Usuarios: usuarios?.map((rel) => sanitizeUsuario(rel.usuario)) ?? []
  };
}

export class GruposService {
  async list({ q } = {}) {
    const grupos = await prisma.grupo.findMany({
      where: q ? { Nombre: { contains: q } } : undefined,
      include: grupoInclude(),
      orderBy: { Nombre: "asc" }
    });
    return grupos.map(normalizeGrupo);
  }

  async get(id) {
    const grupo = await prisma.grupo.findUnique({
      where: { GrupoID: Number(id) },
      include: grupoInclude()
    });
    if (!grupo) throw notFound("Grupo");
    return normalizeGrupo(grupo);
  }

  create(data) {
    if (!data.Nombre) throw new HttpError(400, "El nombre del grupo es obligatorio.");
    return prisma.grupo.create({
      data: {
        Nombre: String(data.Nombre).trim(),
        Descripcion: data.Descripcion ? String(data.Descripcion).trim() : null
      }
    });
  }

  async update(id, data) {
    await this.get(id);
    return prisma.grupo.update({
      where: { GrupoID: Number(id) },
      data: {
        Nombre: data.Nombre !== undefined ? String(data.Nombre).trim() : undefined,
        Descripcion: data.Descripcion !== undefined ? String(data.Descripcion || "").trim() || null : undefined
      }
    });
  }

  async remove(id) {
    await this.get(id);
    await prisma.grupo.delete({ where: { GrupoID: Number(id) } });
    return { deleted: true };
  }

  async assignUsuario(grupoId, usuarioId) {
    const GrupoID = Number(grupoId);
    const UsuarioID = Number(usuarioId);
    const exists = await prisma.usuarioGrupo.findFirst({ where: { GrupoID, UsuarioID } });
    if (exists) return exists;
    return prisma.usuarioGrupo.create({ data: { GrupoID, UsuarioID } });
  }

  async unassignUsuario(grupoId, usuarioId) {
    const rel = await prisma.usuarioGrupo.findFirst({
      where: { GrupoID: Number(grupoId), UsuarioID: Number(usuarioId) }
    });
    if (!rel) throw notFound("Asignacion");
    await prisma.usuarioGrupo.delete({ where: { UsuarioGrupoID: rel.UsuarioGrupoID } });
    return { deleted: true };
  }

  async replaceUsuarios(grupoId, usuarioIds = []) {
    const GrupoID = Number(grupoId);
    const ids = [...new Set(usuarioIds.map(Number).filter(Boolean))];
    await this.get(GrupoID);

    await prisma.$transaction(async (tx) => {
      await tx.usuarioGrupo.deleteMany({ where: { GrupoID } });
      if (ids.length) {
        await tx.usuarioGrupo.createMany({
          data: ids.map((UsuarioID) => ({ GrupoID, UsuarioID }))
        });
      }
    });

    return this.get(GrupoID);
  }
}
