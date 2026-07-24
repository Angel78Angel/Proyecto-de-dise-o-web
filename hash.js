import { prisma } from "../config/prisma.js";
import { HttpError, notFound } from "../utils/http-error.js";

export class ContactoService {
  crear(data) {
    if (!data.Nombre || !data.Correo || !data.Mensaje) {
      throw new HttpError(400, "Nombre, Correo y Mensaje son obligatorios.");
    }

    return prisma.contacto.create({
      data: {
        Nombre: String(data.Nombre).trim(),
        Correo: String(data.Correo).trim().toLowerCase(),
        Mensaje: String(data.Mensaje).trim()
      }
    });
  }

  listar({ q } = {}) {
    return prisma.contacto.findMany({
      where: q
        ? {
            OR: [
              { Nombre: { contains: q } },
              { Correo: { contains: q } },
              { Mensaje: { contains: q } }
            ]
          }
        : undefined,
      orderBy: { Fecha: "desc" }
    });
  }

  async obtener(id) {
    const contacto = await prisma.contacto.findUnique({
      where: { ContactoID: Number(id) }
    });
    if (!contacto) throw notFound("Contacto");
    return contacto;
  }

  async actualizar(id, data) {
    await this.obtener(id);
    return prisma.contacto.update({
      where: { ContactoID: Number(id) },
      data: {
        Nombre: data.Nombre !== undefined ? String(data.Nombre).trim() : undefined,
        Correo: data.Correo !== undefined ? String(data.Correo).trim().toLowerCase() : undefined,
        Mensaje: data.Mensaje !== undefined ? String(data.Mensaje).trim() : undefined
      }
    });
  }

  async eliminar(id) {
    await this.obtener(id);
    await prisma.contacto.delete({ where: { ContactoID: Number(id) } });
    return { deleted: true };
  }
}
