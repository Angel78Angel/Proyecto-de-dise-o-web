import 'dotenv/config';
import { PrismaClient } from "@prisma/client";

class PrismaService {
  static instance;

  static getClient() {
    if (!PrismaService.instance) {
      PrismaService.instance = new PrismaClient({
        log: process.env.NODE_ENV === "development"
          ? ["query", "error", "warn"]
          : ["error"]
      });
    }

    return PrismaService.instance;
  }
}

export const prisma = PrismaService.getClient();