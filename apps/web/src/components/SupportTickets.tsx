import { useState, type FormEvent, useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Send,
  X,
  Loader2,
  AlertCircle,
  Clock,
  User,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'
import type {
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  SupportTicketSummary,
  SupportTicketMessageSummary,
} from '@vivass/shared'
import {
  SUPPORT_TICKET_CATEGORIES,
  SUPPORT_TICKET_CATEGORY_LABELS,
  SUPPORT_TICKET_PRIORITIES,
  SUPPORT_TICKET_PRIORITY_LABELS,
  SUPPORT_TICKET_STATUSES,
  SUPPORT_TICKET_STATUS_LABELS,
} from '@vivass/shared'
import { apiFetch, type ApiError } from '../lib/api'
import { useInstitution } from '../lib/institution'
import { useAuth } from '../lib/auth'
import { formatDateTime } from '../lib/format'
import { Button, Card, Input, Label, Modal, PageHeader, Textarea, Badge, Select } from '../components/ui'

interface SupportTicketsListProps {
  onClose?: () => void
  defaultCategory?: SupportTicketCategory
}

export function SupportTicketsList({ onClose, defaultCategory }: SupportTicketsListProps) {
  const { current, loading: institutionLoading } = useInstitution()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<SupportTicketStatus | ''>('')
  const [category, setCategory] = useState<SupportTicketCategory | ''>(defaultCategory ?? '')
  const [priority, setPriority] = useState<SupportTicketPriority | ''>('')
  const [search, setSearch] = useState('')
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketSummary | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showTicketModal, setShowTicketModal] = useState(false)

  const createMutation = useMutation({
    mutationFn: async (data: {
      title: string
      description: string
      category: SupportTicketCategory
      priority: SupportTicketPriority
    }) => {
      return apiFetch<SupportTicketSummary>(`/institutions/${current?.id}/support/tickets`, {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets', current?.id] })
      setShowCreateModal(false)
    },
    onError: (error) => {
      console.error('Erro ao criar chamado:', error)
    },
  })

  const query = useQuery({
    queryKey: ['support-tickets', current?.id, page, status, category, priority, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '20',
      })
      if (status) params.set('status', status)
      if (category) params.set('category', category)
      if (priority) params.set('priority', priority)
      if (search) params.set('search', search)
      return apiFetch<{
        items: SupportTicketSummary[]
        total: number
        page: number
        pageSize: number
        totalPages: number
      }>(`/institutions/${current?.id}/support/tickets?${params.toString()}`)
    },
    enabled: Boolean(current),
  })

  if (institutionLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Carregando…
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="card p-8 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-slate-900">Nenhuma instituição vinculada</h2>
        <p className="mt-2 text-slate-600">Seu usuário não possui vínculo ativo com uma instituição.</p>
      </div>
    )
  }

  const tickets = query.data?.items ?? []
  const total = query.data?.total ?? 0
  const totalPages = query.data?.totalPages ?? 1

  const handleCreateSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    createMutation.mutate({
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as SupportTicketCategory,
      priority: formData.get('priority') as SupportTicketPriority,
    })
  }

  return (
    <div>
      <PageHeader
        title="Central de Suporte"
        description="Abra, acompanhe e gerencie chamados de suporte técnico, pedagógico, LGPD e acesso."
        actions={
          <Button onClick={() => setShowCreateModal(true)} disabled={createMutation.isPending}>
            <Send className="h-4 w-4" aria-hidden="true" />
            Novo chamado
          </Button>
        }
      />

      <div className="card overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            placeholder="Buscar por título ou descrição"
            className="input w-full lg:max-w-xs"
            aria-label="Buscar chamados"
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as SupportTicketStatus | '')
              setPage(1)
            }}
            className="input w-full lg:max-w-[180px]"
            aria-label="Filtrar por status"
          >
            <option value="">Todos os status</option>
            {SUPPORT_TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>{SUPPORT_TICKET_STATUS_LABELS[s]}</option>
            ))}
          </Select>
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as SupportTicketCategory | '')
              setPage(1)
            }}
            className="input w-full lg:max-w-[180px]"
            aria-label="Filtrar por categoria"
          >
            <option value="">Todas as categorias</option>
            {SUPPORT_TICKET_CATEGORIES.map((c) => (
              <option key={c} value={c}>{SUPPORT_TICKET_CATEGORY_LABELS[c]}</option>
            ))}
          </Select>
          <Select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value as SupportTicketPriority | '')
              setPage(1)
            }}
            className="input w-full lg:max-w-[160px]"
            aria-label="Filtrar por prioridade"
          >
            <option value="">Todas as prioridades</option>
            {SUPPORT_TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>{SUPPORT_TICKET_PRIORITY_LABELS[p]}</option>
            ))}
          </Select>
          <p className="text-xs text-slate-600 lg:ml-auto">{total} chamado(s)</p>
        </div>

        {/* Tickets Table */}
        {query.isLoading ? (
          <div className="p-8 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-600" aria-hidden="true" />
            <p className="mt-2 text-sm text-slate-600">Carregando chamados…</p>
          </div>
        ) : (tickets.length === 0 ? (
          <div className="p-8 text-center">
            <MessageSquare className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Nenhum chamado encontrado</h3>
            <p className="mt-2 text-slate-600">
              {search || status || category || priority
                ? 'Ajuste os filtros para localizar chamados.'
                : 'Nenhum chamado foi aberto ainda. Seja o primeiro a criar um.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Título</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Categoria</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Prioridade</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Criado por</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Atualizado</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/60 cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
                    <td className="px-4 py-3 font-medium text-slate-900 truncate max-w-[300px]">{ticket.title}</td>
                    <td className="px-4 py-3">
                      <Badge tone="info">{SUPPORT_TICKET_CATEGORY_LABELS[ticket.category]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={ticket.priority === 'URGENTE' ? 'danger' : ticket.priority === 'ALTA' ? 'warning' : 'neutral'}>
                        {SUPPORT_TICKET_PRIORITY_LABELS[ticket.priority]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={
                        ticket.status === 'RESOLVIDO' || ticket.status === 'FECHADO' ? 'success' :
                        ticket.status === 'EM_ANDAMENTO' ? 'info' :
                        ticket.status === 'AGUARDANDO_USUARIO' ? 'warning' : 'neutral'
                      }>
                        {SUPPORT_TICKET_STATUS_LABELS[ticket.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{ticket.createdByName}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDateTime(ticket.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelectedTicket(ticket)
                        }}
                        aria-label={`Ver detalhes do chamado ${ticket.title}`}
                        title="Ver detalhes"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
              <p className="text-xs text-slate-600">Página {page} de {totalPages}</p>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPage((v) => Math.max(1, v - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Anterior
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
                  disabled={page === totalPages}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          )}
      </div>

      {/* Create Ticket Modal */}
      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Novo chamado de suporte"
        description="Descreva o problema ou dúvida. Nossa equipe responderá o mais breve possível."
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4" noValidate>
          <div>
            <Label htmlFor="ticket-title">Título</Label>
            <Input
              id="ticket-title"
              name="title"
              required
              placeholder="Ex: Erro ao acessar o painel"
              autoFocus
            />
          </div>

          <div>
            <Label htmlFor="ticket-category">Categoria</Label>
            <Select
              id="ticket-category"
              name="category"
              value={defaultCategory ?? ''}
              onChange={(e) => {}}
              required
            >
              <option value="">Selecione a categoria</option>
              {SUPPORT_TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>{SUPPORT_TICKET_CATEGORY_LABELS[c]}</option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="ticket-priority">Prioridade</Label>
            <Select
              id="ticket-priority"
              name="priority"
              value="NORMAL"
              onChange={(e) => {}}
              required
            >
              {SUPPORT_TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p}>{SUPPORT_TICKET_PRIORITY_LABELS[p]}</option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="ticket-description">Descrição detalhada</Label>
            <Textarea
              id="ticket-description"
              name="description"
              required
              rows={6}
              placeholder="Descreva o problema com o máximo de detalhes: o que aconteceu, quando, em qual tela, mensagens de erro, etc."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setShowCreateModal(false)} disabled={createMutation.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Enviar chamado
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Ticket Detail Modal */}
      <Modal
        open={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket?.title ?? 'Chamado'}
        description={`Status: ${SUPPORT_TICKET_STATUS_LABELS[selectedTicket?.status ?? 'ABERTO']} • Prioridade: ${SUPPORT_TICKET_PRIORITY_LABELS[selectedTicket?.priority ?? 'NORMAL']}`}
      >
        {selectedTicket && (
          <TicketDetailView
            ticket={selectedTicket}
            onClose={() => setSelectedTicket(null)}
          />
        )}
      </Modal>
    </div>
  )
}

interface TicketDetailViewProps {
  ticket: SupportTicketSummary
  onClose: () => void
}

function TicketDetailView({ ticket, onClose }: TicketDetailViewProps) {
  const { current } = useInstitution()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [messages, setMessages] = useState<SupportTicketMessageSummary[]>([])
  const [loadingMessages, setLoadingMessages] = useState(true)
  const [newMessage, setNewMessage] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [showInternal, setShowInternal] = useState(false)

  const isStaff = user?.platformRole === 'SUPERADMIN' ||
    user?.memberships.some(m => m.institutionId === current?.id && ['SCHOOL_MANAGER', 'COORDINATOR', 'TEACHER', 'MULTIDISCIPLINARY'].includes(m.role))

  const isOwner = ticket.createdById === user?.id
  const canManage = isStaff || isOwner

  useEffect(() => {
    if (!ticket) return
    setLoadingMessages(true)
    apiFetch<SupportTicketMessageSummary[]>(`/institutions/${current?.id}/support/tickets/${ticket.id}/messages`)
      .then(setMessages)
      .finally(() => setLoadingMessages(false))
  }, [ticket, current?.id])

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      return apiFetch(`/institutions/${current?.id}/support/tickets/${ticket.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ content, isInternal: showInternal && isStaff }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-tickets', current?.id] })
      setNewMessage('')
    },
    onError: (error) => {
      console.error('Erro ao enviar mensagem:', error)
    },
  })

  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!newMessage.trim() || sendingMessage) return
    sendMessage.mutate(newMessage.trim())
  }

  if (loadingMessages) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" aria-hidden="true" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Ticket Header */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-2">
          <Badge tone={
            ticket.priority === 'URGENTE' ? 'danger' :
            ticket.priority === 'ALTA' ? 'warning' : 'neutral'
          }>
            {SUPPORT_TICKET_PRIORITY_LABELS[ticket.priority]}
          </Badge>
          <Badge tone="info">{SUPPORT_TICKET_CATEGORY_LABELS[ticket.category]}</Badge>
          <Badge tone={
            ticket.status === 'RESOLVIDO' || ticket.status === 'FECHADO' ? 'success' :
            ticket.status === 'EM_ANDAMENTO' ? 'info' :
            ticket.status === 'AGUARDANDO_USUARIO' ? 'warning' : 'neutral'
          }>
            {SUPPORT_TICKET_STATUS_LABELS[ticket.status]}
          </Badge>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span>Criado por: <strong>{ticket.createdByName}</strong></span>
          {ticket.assignedToName && (
            <span className="mx-2">•</span>
          )}
          {ticket.assignedToName && (
            <span>Atribuído a: <strong>{ticket.assignedToName}</strong></span>
          )}
          <span className="mx-2">•</span>
          <span>Atualizado: <strong>{formatDateTime(ticket.updatedAt)}</strong></span>
        </div>
      </div>

      {/* Description */}
      <div className="prose prose-slate max-w-none">
        <h4 className="font-semibold text-slate-900 mb-2">Descrição</h4>
        <div className="whitespace-pre-wrap text-slate-700">{ticket.description}</div>
      </div>

      {/* Messages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-slate-900">Mensagens ({messages.length})</h4>
          {isStaff && (
            <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={showInternal}
                onChange={(e) => setShowInternal(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Mostrar mensagens internas
            </label>
          )}
        </div>

        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          {messages
            .filter(msg => !msg.isInternal || showInternal)
            .map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 rounded-xl border p-4 ${msg.isInternal ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}
              >
                <User className="mt-1 h-8 w-8 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold" aria-hidden="true">
                  {msg.authorName.charAt(0).toUpperCase()}
                </User>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">{msg.authorName}</span>
                    {msg.isInternal && (
                      <Badge tone="warning" className="text-[10px]">Interna</Badge>
                    )}
                    <span className="text-slate-400">{formatDateTime(msg.createdAt)}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-slate-700">{msg.content}</p>
                </div>
              </div>
            ))}
          {messages.length === 0 && (
            <div className="text-center py-8 text-slate-500">
              <MessageSquare className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <p className="mt-2">Nenhuma mensagem ainda. Seja o primeiro a responder.</p>
            </div>
          )}
        </div>

        {/* Send Message Form */}
        {canManage && (
          <form onSubmit={handleSendMessage} className="mt-4 flex gap-3">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={isStaff && showInternal ? 'Mensagem interna (visível apenas para equipe)...' : 'Digite sua resposta...'}
              className="input flex-1 min-h-[80px] resize-y"
              rows={3}
              required
            />
            <Button type="submit" disabled={!newMessage.trim() || sendingMessage}>
              {sendingMessage ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Enviando…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Enviar
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}