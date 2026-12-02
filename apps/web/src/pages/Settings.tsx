import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Building2, ShieldCheck, UserRound, Mail, Phone, MapPin, Save, Loader2 } from 'lucide-react'
import { ROLE_LABELS, SCHOOL_MANAGER, COORDINATOR } from '@vivass/shared'
import { useAuth } from '../lib/auth'
import { useInstitution } from '../lib/institution'
import { usePermissionChecker } from '../lib/permissions'
import { initials } from '../lib/format'
import { apiFetch, ApiError } from '../lib/api'
import { Badge, Button, Card, Label, Modal, PageHeader, Textarea } from '../components/ui'

export default function SettingsPage() {
  const { user } = useAuth()
  const { current, loading: institutionLoading } = useInstitution()
  const canManageInstitution = usePermissionChecker()('institution:manage')
  const queryClient = useQueryClient()

  const membership = user?.memberships.find(
    (item) => item.institutionId === current?.id,
  )
  const isSuperadmin = user?.platformRole === 'SUPERADMIN'
  const isAdminOrGestor = membership?.role === SCHOOL_MANAGER || membership?.role === COORDINATOR
  const canEditSettings = isSuperadmin || isAdminOrGestor

  const role = isSuperadmin
    ? ROLE_LABELS.SUPERADMIN
    : membership
      ? ROLE_LABELS[membership.role]
      : 'Sem vínculo ativo'

  // Form state for institution settings
  const [instName, setInstName] = useState(current?.name ?? '')
  const [instEmail, setInstEmail] = useState(current?.email ?? '')
  const [instPhone, setInstPhone] = useState(current?.phone ?? '')
  const [instCity, setInstCity] = useState(current?.city ?? '')
  const [instState, setInstState] = useState(current?.state ?? '')
  const [instAddress, setInstAddress] = useState(current?.address ?? '')
  const [instCep, setInstCep] = useState(current?.cep ?? '')
  const [instCnpj, setInstCnpj] = useState(current?.cnpj ?? '')

  const [showInstModal, setShowInstModal] = useState(false)
  const [savingInst, setSavingInst] = useState(false)
  const [instError, setInstError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const updateInstitution = useMutation({
    mutationFn: async (data: {
      name: string
      email: string
      phone: string
      city: string
      state: string
      address: string
      cep: string
      cnpj: string
    }) => {
      return apiFetch(`/institutions/${current?.id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institution', current?.id] })
      queryClient.invalidateQueries({ queryKey: ['institutions'] })
      setShowInstModal(false)
      setSavingInst(false)
      setNotice('Instituição atualizada com sucesso.')
    },
    onError: (error) => {
      setSavingInst(false)
      setInstError(
        error instanceof ApiError ? error.message : 'Não foi possível atualizar a instituição.',
      )
    },
  })

  const handleInstSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setInstError(null)
    setSavingInst(true)
    updateInstitution.mutate({
      name: instName,
      email: instEmail,
      phone: instPhone,
      city: instCity,
      state: instState,
      address: instAddress,
      cep: instCep,
      cnpj: instCnpj,
    })
  }

  const openInstModal = () => {
    setInstName(current?.name ?? '')
    setInstEmail(current?.email ?? '')
    setInstPhone(current?.phone ?? '')
    setInstCity(current?.city ?? '')
    setInstState(current?.state ?? '')
    setInstAddress(current?.address ?? '')
    setInstCep(current?.cep ?? '')
    setInstCnpj(current?.cnpj ?? '')
    setInstError(null)
    setShowInstModal(true)
  }

  if (institutionLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
          Carregando instituição…
        </div>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="card p-8 text-center">
        <Building2 className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-semibold text-slate-900">Nenhuma instituição vinculada</h2>
        <p className="mt-2 text-slate-600">Seu usuário não possui vínculo ativo com uma instituição.</p>
      </div>
    )
  }

  if (!canEditSettings) {
    return (
      <div>
        <PageHeader
          title="Configurações"
          description="Acesso restrito. Apenas administradores e gestores podem alterar as configurações da instituição."
        />
        <div className="card p-8 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">Permissão necessária</h3>
          <p className="mt-2 text-slate-600 max-w-md mx-auto">
            Você não possui permissão para gerenciar as configurações desta instituição.
            Solicite ao administrador ou gestor escolar a atualização dos dados.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3 text-sm">
            <span className="font-medium text-slate-700">Seu perfil:</span>
            <Badge tone={membership || isSuperadmin ? 'success' : 'warning'}>{role}</Badge>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Configurações da instituição"
        description="Gerencie os dados cadastrais, contato e endereço da instituição. Apenas administradores e gestores têm acesso."
      />

      {notice ? (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {notice}
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Account & Profile Section */}
        <section className="card p-5 sm:p-6" aria-labelledby="account-settings-title">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="account-settings-title" className="font-semibold text-slate-900">
                Conta e perfil
              </h2>
              <p className="text-sm text-slate-600">Informações da sessão atual</p>
            </div>
          </div>

          <dl className="divide-y divide-slate-200">
            <div className="flex items-center gap-3 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                {user ? initials(user.name) : '—'}
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-slate-400">Nome</dt>
                <dd className="truncate text-sm font-semibold text-slate-900">{user?.name ?? '—'}</dd>
              </div>
            </div>
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">E-mail</dt>
              <dd className="mt-1 break-all text-sm text-slate-900">{user?.email ?? '—'}</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs font-medium text-slate-400">Perfil de acesso</dt>
              <dd className="mt-1">
                <Badge tone={membership || isSuperadmin ? 'success' : 'warning'}>
                  {role}
                </Badge>
              </dd>
            </div>
            {membership && membership.createdAt && (
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">Vínculo desde</dt>
                <dd className="mt-1 text-sm text-slate-900">{membership.createdAt.slice(0, 10)}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Institution Settings - Main editable section */}
        <section className="card p-5 sm:p-6" aria-labelledby="institution-settings-title">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="institution-settings-title" className="font-semibold text-slate-900">
                  Dados da instituição
                </h2>
                <p className="text-sm text-slate-600">Informações cadastrais e de contato</p>
              </div>
            </div>
            {canEditSettings && (
              <Button variant="outline" size="sm" onClick={openInstModal}>
                <Save className="h-4 w-4" aria-hidden="true" />
                Editar
              </Button>
            )}
          </div>

          {institutionLoading ? (
            <p className="py-4 text-sm text-slate-600">Carregando…</p>
          ) : (
            <dl className="divide-y divide-slate-200">
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">Nome da instituição</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">{current.name}</dd>
              </div>
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">E-mail institucional</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                  <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {current.email ?? '—'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">Telefone</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                  <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {current.phone ?? '—'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">Endereço</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                  <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {current.address ? `${current.address}, ${current.city} · ${current.state} · CEP: ${current.cep}` : '—'}
                </dd>
              </div>
              <div className="py-3">
                <dt className="text-xs font-medium text-slate-400">CNPJ</dt>
                <dd className="mt-1 text-sm text-slate-900 font-mono">{current.cnpj ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <div>
                  <dt className="text-xs font-medium text-slate-400">Ambiente</dt>
                  <dd className="mt-1 text-sm text-slate-900">
                    {current.isDemo ? 'Demonstração com dados fictícios' : 'Instituição ativa'}
                  </dd>
                </div>
                {current.isDemo ? <Badge tone="warning">Demonstração</Badge> : <Badge tone="success">Ativa</Badge>}
              </div>
            </dl>
          )}
        </section>

        {/* Security & Access Section */}
        <section className="card p-5 sm:col-span-2 sm:p-6" aria-labelledby="security-settings-title">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="security-settings-title" className="font-semibold text-slate-900">
                Segurança e acesso
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Seu acesso é controlado pelo perfil e pelos vínculos ativos com a instituição.
                Para alterar permissões ou dados cadastrais de usuários, use a seção "Equipe e vínculos"
                no menu lateral. Apenas administradores e gestores podem gerenciar vínculos.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-medium text-slate-900">Ações disponíveis para seu perfil ({role})</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              {isSuperadmin && (
                <>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Gerenciar todas as instituições da rede</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Criar, editar e excluir instituições</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Acesso total a todos os módulos</li>
                </>
              )}
              {isAdminOrGestor && !isSuperadmin && (
                <>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Editar dados da instituição (nome, e-mail, telefone, endereço)</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Gerenciar equipe e vínculos (criar usuários, alterar perfis)</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Acesso a todos os módulos VIVASS da instituição</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Configurar LGPD, consentimentos e auditoria</li>
                </>
              )}
              {!canEditSettings && (
                <>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" /> Visualizar painel e relatórios (conforme permissões do perfil)</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" /> Acessar módulos permitidos pelo seu perfil</li>
                  <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" /> Solicitar alterações ao administrador/gestor</li>
                </>
              )}
            </ul>
          </div>
        </section>

        {/* Institution Edit Modal */}
        <Modal
          open={showInstModal}
          onClose={() => setShowInstModal(false)}
          title="Editar dados da instituição"
          description="Alterações afetarão toda a plataforma. Preencha com atenção."
        >
          <form onSubmit={handleInstSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="inst-name">Nome da instituição</Label>
                <input
                  id="inst-name"
                  type="text"
                  className="input"
                  value={instName}
                  onChange={(e) => setInstName(e.target.value)}
                  required
                  placeholder="Ex: Escola Municipal VIVASS"
                />
              </div>
              <div>
                <Label htmlFor="inst-email">E-mail institucional</Label>
                <input
                  id="inst-email"
                  type="email"
                  className="input"
                  value={instEmail}
                  onChange={(e) => setInstEmail(e.target.value)}
                  placeholder="contato@escola.edu.br"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="inst-phone">Telefone</Label>
                <input
                  id="inst-phone"
                  type="tel"
                  className="input"
                  value={instPhone}
                  onChange={(e) => setInstPhone(e.target.value)}
                  placeholder="(19) 3000-0000"
                />
              </div>
              <div>
                <Label htmlFor="inst-cnpj">CNPJ</Label>
                <input
                  id="inst-cnpj"
                  type="text"
                  className="input"
                  value={instCnpj}
                  onChange={(e) => setInstCnpj(e.target.value)}
                  placeholder="00.000.000/0000-00"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="inst-cep">CEP</Label>
                <input
                  id="inst-cep"
                  type="text"
                  className="input"
                  value={instCep}
                  onChange={(e) => setInstCep(e.target.value)}
                  placeholder="00000-000"
                />
              </div>
              <div>
                <Label htmlFor="inst-city">Cidade</Label>
                <input
                  id="inst-city"
                  type="text"
                  className="input"
                  value={instCity}
                  onChange={(e) => setInstCity(e.target.value)}
                  placeholder="Campinas"
                />
              </div>
              <div>
                <Label htmlFor="inst-state">Estado</Label>
                <input
                  id="inst-state"
                  type="text"
                  className="input"
                  value={instState}
                  onChange={(e) => setInstState(e.target.value)}
                  placeholder="SP"
                  maxLength={2}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="inst-address">Endereço completo</Label>
              <input
                id="inst-address"
                type="text"
                className="input"
                value={instAddress}
                onChange={(e) => setInstAddress(e.target.value)}
                placeholder="Rua Exemplo, 123 - Bairro Centro"
              />
            </div>

            {instError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {instError}
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setShowInstModal(false)} disabled={savingInst}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savingInst}>
                {savingInst ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Salvando…
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Salvar alterações
                  </>
                )}
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  )
}