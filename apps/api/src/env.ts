import { randomBytes } from 'node:crypto'
import 'dotenv/config'
import { z } from 'zod'

const isProduction = process.env.NODE_ENV === 'production'
if (!process.env.DATABASE_URL && !isProduction) process.env.DATABASE_URL = 'file:./dev.db'
if (!process.env.WEB_ORIGIN && !isProduction) process.env.WEB_ORIGIN = 'http://localhost:5173'
if (!process.env.COOKIE_SECURE) process.env.COOKIE_SECURE = isProduction ? 'true' : 'false'
if (!process.env.JWT_SECRET && !isProduction) process.env.JWT_SECRET = randomBytes(32).toString('base64url')

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória em produção.'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET deve ter ao menos 32 caracteres (defina no apps/api/.env).'),
  WEB_ORIGIN: z.string().min(1, 'WEB_ORIGIN é obrigatória em produção.'),
  COOKIE_SECURE: z.enum(['true', 'false']).transform((value) => value === 'true'),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
    .join('\n')
  throw new Error(`Configuração de ambiente inválida:\n${issues}`)
}

export const env = parsed.data