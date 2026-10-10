import { Injectable, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { Pool } from 'pg';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const { DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME, DB_ENV } = process.env;
    if (
      !DB_USER ||
      !DB_PASSWORD ||
      !DB_HOST ||
      !DB_PORT ||
      !DB_NAME ||
      !DB_ENV
    ) {
      throw new Error('Missing required database environment variables.');
    }

    const databaseUrl = `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}-${DB_ENV}?schema=public`;
    const pool = new Pool({ connectionString: databaseUrl });
    const adapter = new PrismaPg(pool);

    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}