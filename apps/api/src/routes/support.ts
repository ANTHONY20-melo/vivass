import type { FastifyInstance } from 'fastify'
import type {
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  SupportTicketSummary,
  SupportTicketMessageSummary,
} from '@vivass/shared'
import { prisma } from '../db.js'
import { notFound, forbidden } from '../lib/errors.js'
import { parseInput } from '../lib/validate.js'
import { recordAudit } from '../lib/audit.js'
import {
  assertInstitutionAccess,
  requireAuth,
} from '../lib/tenancy.js'
import { z } from 'zod'

const createTicketSchema = z.object({
  title: z.string().trim().min(5, 'Informe um título com ao menos 5 caracteres.').max(160),
  description: z.string().trim().min(10, 'Descreva o problema com ao menos 10 caracteres.').max(8000),
  category: z.enum(['TECNICO', 'PEDAGOGICO', 'LGPD', 'ACESSO', 'OUTRO']),
  priority: z.enum(['BAIXA', 'NORMAL', 'ALTA', 'URGENTE']).default('NORMAL'),
})

const updateTicketSchema = z.object({
  title: z.string().trim().min(5).max(160).optional(),
  description: z.string().trim().min(10).max(8000).optional(),
  category: z.enum(['TECNICO', 'PEDAGOGICO', 'LGPD', 'ACESSO', 'OUTRO']).optional(),
  priority: z.enum(['BAIXA', 'NORMAL', 'ALTA', 'URGENTE']).optional(),
  status: z.enum(['ABERTO', 'EM_ANDAMENTO', 'AGUARDANDO_USUARIO', 'RESOLVIDO', 'FECHADO']).optional(),
  assignedToId: z.string().trim().min(1).nullable().optional(),
})

const createMessageSchema = z.object({
  content: z.string().trim().min(1, 'Escreva uma mensagem.').max(8000),
  isInternal: z.boolean().default(false),
})

const ticketQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['ABERTO', 'EM_ANDAMENTO', 'AGUARDANDO_USUARIO', 'RESOLVIDO', 'FECHADO']).optional(),
  category: z.enum(['TECNICO', 'PEDAGOGICO', 'LGPD', 'ACESSO', 'OUTRO']).optional(),
  priority: z.enum(['BAIXA', 'NORMAL', 'ALTA', 'URGENTE']).optional(),
  search: z.string().trim().max(160).optional(),
})

async function toTicketSummary(ticket: {
  id: string
  title: string
  description: string
  category: string
  priority: string
  status: string
  createdById: string
  assignedToId: string | null
  institutionId: string
  createdAt: Date
  updatedAt: Date
  resolvedAt: Date | null
  closedAt: Date | null
  createdBy: { name: string }
  assignedTo: { name: string } | null
  _count: { messages: number }
  messages: { createdAt: Date }[]
}): Promise<SupportTicketSummary> {
  const lastMessage = ticket.messages.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]
  return {
    id: ticket.id,
    title: ticket.title,
    description: ticket.description,
    category: ticket.category as SupportTicketCategory,
    priority: ticket.priority as SupportTicketPriority,
    status: ticket.status as SupportTicketStatus,
    createdById: ticket.createdById,
    createdByName: ticket.createdBy.name,
    assignedToId: ticket.assignedToId,
    assignedToName: ticket.assignedTo?.name ?? null,
    institutionId: ticket.institutionId,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
    resolvedAt: ticket.resolvedAt?.toISOString() ?? null,
    closedAt: ticket.closedAt?.toISOString() ?? null,
    messageCount: ticket._count.messages,
    lastMessageAt: lastMessage?.createdAt.toISOString() ?? null,
  }
}

async function toMessageSummary(message: {
  id: string
  ticketId: string
  authorId: string
  content: string
  isInternal: boolean
  createdAt: Date
  author: { name: string }
}): Promise<SupportTicketMessageSummary> {
  return {
    id: message.id,
    ticketId: message.ticketId,
    authorId: message.authorId,
    authorName: message.author.name,
    content: message.content,
    isInternal: message.isInternal,
    createdAt: message.createdAt.toISOString(),
  }
}

export async function supportRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    '/institutions/:institutionId/support/tickets',
    { preHandler: app.authenticate },
    async (request) => {
      const auth = requireAuth(request)
      const { institutionId } = request.params as { institutionId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const query = parseInput(ticketQuerySchema, request.query)
      const { page, pageSize, status, category, priority, search } = query

      const where: Record<string, unknown> = { institutionId }
      if (status) where.status = status
      if (category) where.category = category
      if (priority) where.priority = priority
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ]
      }

      const [tickets, total] = await Promise.all([
        prisma.supportTicket.findMany({
          where,
          include: {
            createdBy: { select: { name: true } },
            assignedTo: { select: { name: true } },
            _count: { select: { messages: true } },
            messages: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        prisma.supportTicket.count({ where }),
      ])

      const summaries = await Promise.all(tickets.map(toTicketSummary))

      return {
        items: summaries,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      }
    },
  )

  app.post(
    '/institutions/:institutionId/support/tickets',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const auth = requireAuth(request)
      const { institutionId } = request.params as { institutionId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const input = parseInput(createTicketSchema, request.body)

      const ticket = await prisma.supportTicket.create({
        data: {
          ...input,
          institutionId,
          createdById: auth.user.id,
          status: 'ABERTO',
        },
        include: {
          createdBy: { select: { name: true } },
          assignedTo: { select: { name: true } },
          _count: { select: { messages: true } },
          messages: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
        },
      })

      await recordAudit({
        actorId: auth.user.id,
        institutionId,
        action: 'TICKET_CREATE',
        entity: 'SupportTicket',
        entityId: ticket.id,
        metadata: { title: ticket.title, category: ticket.category },
        ip: request.ip,
      })

      const summary = await toTicketSummary(ticket)
      return reply.code(201).send(summary)
    },
  )

  app.get(
    '/institutions/:institutionId/support/tickets/:ticketId',
    { preHandler: app.authenticate },
    async (request) => {
      const auth = requireAuth(request)
      const { institutionId, ticketId } = request.params as { institutionId: string; ticketId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const ticket = await prisma.supportTicket.findUnique({
        where: { id: ticketId, institutionId },
        include: {
          createdBy: { select: { name: true } },
          assignedTo: { select: { name: true } },
          _count: { select: { messages: true } },
          messages: {
            include: { author: { select: { name: true } } },
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!ticket) throw notFound('Chamado não encontrado.')

      const summary = await toTicketSummary(ticket)
      const messages = await Promise.all(
        ticket.messages.map((msg) =>
          toMessageSummary({ ...msg, author: msg.author }),
        ),
      )

      return { ...summary, messages }
    },
  )

  app.patch(
    '/institutions/:institutionId/support/tickets/:ticketId',
    { preHandler: app.authenticate },
    async (request) => {
      const auth = requireAuth(request)
      const { institutionId, ticketId } = request.params as { institutionId: string; ticketId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const ticket = await prisma.supportTicket.findUnique({
        where: { id: ticketId, institutionId },
      })

      if (!ticket) throw notFound('Chamado não encontrado.')

      const input = parseInput(updateTicketSchema, request.body)

      const canManage = auth.user.platformRole === 'SUPERADMIN' ||
        auth.memberships.some(m => m.institutionId === institutionId && ['SCHOOL_MANAGER', 'COORDINATOR'].includes(m.role))

      if (!canManage && input.assignedToId !== undefined) {
        throw forbidden('Apenas gestores podem atribuir chamados.')
      }

      if (!canManage && input.status && !['RESOLVIDO', 'FECHADO'].includes(input.status)) {
        throw forbidden('Você só pode marcar o chamado como resolvido ou fechado.')
      }

      const now = new Date()
      const updateData: Record<string, unknown> = { ...input, updatedAt: now }

      if (input.status === 'RESOLVIDO' && ticket.status !== 'RESOLVIDO') {
        updateData.resolvedAt = now
      }
      if (input.status === 'FECHADO' && ticket.status !== 'FECHADO') {
        updateData.closedAt = now
      }
      if (input.status === 'ABERTO' && ticket.status !== 'ABERTO') {
        updateData.resolvedAt = null
        updateData.closedAt = null
      }

      const updated = await prisma.supportTicket.update({
        where: { id: ticketId },
        data: updateData,
        include: {
          createdBy: { select: { name: true } },
          assignedTo: { select: { name: true } },
          _count: { select: { messages: true } },
          messages: { select: { createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1 },
        },
      })

      await recordAudit({
        actorId: auth.user.id,
        institutionId,
        action: 'TICKET_UPDATE',
        entity: 'SupportTicket',
        entityId: ticketId,
        metadata: input,
        ip: request.ip,
      })

      return toTicketSummary(updated)
    },
  )

  app.post(
    '/institutions/:institutionId/support/tickets/:ticketId/messages',
    { preHandler: app.authenticate },
    async (request, reply) => {
      const auth = requireAuth(request)
      const { institutionId, ticketId } = request.params as { institutionId: string; ticketId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const ticket = await prisma.supportTicket.findUnique({
        where: { id: ticketId, institutionId },
      })

      if (!ticket) throw notFound('Chamado não encontrado.')

      const input = parseInput(createMessageSchema, request.body)

      const isStaff = auth.user.platformRole === 'SUPERADMIN' ||
        auth.memberships.some(m => m.institutionId === institutionId && ['SCHOOL_MANAGER', 'COORDINATOR', 'TEACHER', 'MULTIDISCIPLINARY'].includes(m.role))

      const message = await prisma.supportTicketMessage.create({
        data: {
          ticketId,
          authorId: auth.user.id,
          content: input.content,
          isInternal: input.isInternal && isStaff,
        },
        include: { author: { select: { name: true } } },
      })

      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: {
          updatedAt: new Date(),
          status: ticket.status === 'ABERTO' ? 'EM_ANDAMENTO' : ticket.status,
        },
      })

      await recordAudit({
        actorId: auth.user.id,
        institutionId,
        action: 'TICKET_MESSAGE_CREATE',
        entity: 'SupportTicketMessage',
        entityId: message.id,
        metadata: { ticketId, isInternal: message.isInternal },
        ip: request.ip,
      })

      return reply.code(201).send(await toMessageSummary(message))
    },
  )

  app.get(
    '/institutions/:institutionId/support/tickets/:ticketId/messages',
    { preHandler: app.authenticate },
    async (request) => {
      const auth = requireAuth(request)
      const { institutionId, ticketId } = request.params as { institutionId: string; ticketId: string }
      assertInstitutionAccess(auth, institutionId, 'request:read')

      const ticket = await prisma.supportTicket.findUnique({
        where: { id: ticketId, institutionId },
        include: {
          messages: {
            include: { author: { select: { name: true } } },
            orderBy: { createdAt: 'asc' },
          },
        },
      })

      if (!ticket) throw notFound('Chamado não encontrado.')

      const isStaff = auth.user.platformRole === 'SUPERADMIN' ||
        auth.memberships.some(m => m.institutionId === institutionId && ['SCHOOL_MANAGER', 'COORDINATOR', 'TEACHER', 'MULTIDISCIPLINARY'].includes(m.role))

      const messages = ticket.messages
        .filter(msg => !msg.isInternal || isStaff)
        .map(msg => toMessageSummary({ ...msg, author: msg.author }))

      return Promise.all(messages)
    },
  )
}