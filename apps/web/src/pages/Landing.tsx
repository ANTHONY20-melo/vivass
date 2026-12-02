import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain,
  Heart,
  Users,
  Target,
  BarChart3,
  Shield,
  Zap,
  Globe,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  MousePointer,
  Sparkles,
  Eye,
  EyeOff,
  Play,
  Pause,
  RotateCcw,
  Layers,
  Network,
  GraduationCap,
  Leaf,
  ShieldCheck,
  Award,
  BookOpen,
  Calendar,
  MessageSquare,
  Download,
  Upload,
  Search,
  Filter,
  TrendingUp,
  Lock,
  Unlock,
  Key,
  Bell,
  Mail,
  FileText,
  Image,
  Video,
  Music,
  Code,
  Terminal,
  Database,
  Server,
  Cloud,
  Wifi,
  Cpu,
  HardDrive,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Watch,
  Headphones,
  Mic,
  Camera,
  Printer,
  Phone,
  Mailbox,
  Inbox,
  Send,
  Reply,
  Forward,
  Archive,
  Trash,
  Edit,
  Save,
  Copy,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  AlignLeft,
  AlignCenter,
  AlignRight,
  List,
  Grid,
  Columns,
  Rows,
  Split,
  Merge,
  Link2,
  Unlink,
  User,
  Users2,
  UserPlus,
  UserMinus,
  UserCheck,
  UserX,
  UserCog,
  UserSearch,
  Activity,
  HeartPulse,
  BrainCircuit,
  Dna,
  Pill,
  Syringe,
  Stethoscope,
  Bone,
  Ear,
  Hand,
} from 'lucide-react'
import { apiFetch } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Button, Card, Container, Section } from '../components/ui'
import type { Permission } from '@vivass/shared'

const BIOPSYCHO_DIMENSIONS = [
  {
    key: 'BIO',
    label: 'Biológico',
    subtitle: 'Saúde física, nutrição, sono, movimento, desenvolvimento motor',
    icon: Heart,
    color: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    subDimensions: ['Físico', 'Nutricional', 'Motor', 'Sensorial'],
  },
  {
    key: 'PSICO',
    label: 'Psicológico',
    subtitle: 'Emoções, cognição, aprendizagem, saúde mental, autoestima',
    icon: Brain,
    color: 'from-emerald-600 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    subDimensions: ['Emocional', 'Cognitivo', 'Comportamental', 'Identidade'],
  },
  {
    key: 'SOCIAL',
    label: 'Social',
    subtitle: 'Família, comunidade, convivência, cidadania, pertencimento',
    icon: Users,
    color: 'from-teal-500 to-cyan-600',
    bg: 'bg-teal-50 dark:bg-teal-900/20',
    border: 'border-teal-200 dark:border-teal-800',
    subDimensions: ['Familiar', 'Comunitário', 'Escolar', 'Cidadão'],
  },
  {
    key: 'AMBIENTAL',
    label: 'Ambiental',
    subtitle: 'Território, sustentabilidade, espaços educativos, clima escolar',
    icon: Globe,
    color: 'from-green-600 to-emerald-600',
    bg: 'bg-green-50 dark:bg-green-900/20',
    border: 'border-green-200 dark:border-green-800',
    subDimensions: ['Territorial', 'Ecológico', 'Espacial', 'Climático'],
  },
]

const VIVASS_AXES = [
  {
    key: 'VIDA',
    label: 'Vida',
    description: 'Saúde, qualidade de vida e bem-estar no cotidiano escolar',
    icon: Heart,
    color: 'from-emerald-500 to-green-600',
  },
  {
    key: 'VALORES',
    label: 'Valores',
    description: 'Formação humana, cidadania, ética e convivência democrática',
    icon: Target,
    color: 'from-emerald-600 to-teal-600',
  },
  {
    key: 'APRENDIZADO',
    label: 'Aprendizado',
    description: 'Desenvolvimento cognitivo, competências e protagonismo estudantil',
    icon: Brain,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    key: 'SAUDE',
    label: 'Saúde',
    description: 'Integração escola-saúde-comunidade, prevenção e promoção',
    icon: Shield,
    color: 'from-green-600 to-emerald-600',
  },
  {
    key: 'SUSTENTABILIDADE',
    label: 'Sustentabilidade',
    description: 'Educação ambiental, responsabilidade socioambiental e território',
    icon: Globe,
    color: 'from-teal-500 to-cyan-600',
  },
]

const MODULES = [
  {
    name: 'Estudantes & Turmas',
    description: 'Cadastro, consentimentos LGPD, histórico, importação CSV',
    icon: Users,
    permission: 'student:read',
  },
  {
    name: 'Projetos & Atividades',
    description: 'Planejamento por eixo/dimensão, cronograma, execução, evidências',
    icon: Target,
    permission: 'project:read',
  },
  {
    name: 'Planos de Ação',
    description: 'Metas, marcos, responsáveis, dependências, progresso',
    icon: Target,
    permission: 'plan:read',
  },
  {
    name: 'Diagnóstico Biopsicossocial',
    description: 'Questionário anônimo 4 dimensões, resultados agregados por eixo',
    icon: Brain,
    permission: 'diagnostic:read',
  },
  {
    name: 'Comunicados & Biblioteca',
    description: 'Segmentação por perfil, anexos, versionamento, público-alvo',
    icon: Globe,
    permission: 'communication:read',
  },
  {
    name: 'Relatórios & Analytics',
    description: 'PDF/Excel com identidade VIVASS, dashboards, exportação agendada',
    icon: BarChart3,
    permission: 'report:read',
  },
  {
    name: 'Portal Família/Estudante',
    description: 'Comunicados, agenda, materiais, conquistas — sem dados sensíveis',
    icon: Users,
    permission: 'portal:access',
  },
  {
    name: 'LGPD & Auditoria',
    description: 'Consentimentos, solicitações titular, logs imutáveis, rastreabilidade',
    icon: Shield,
    permission: 'audit:read',
  },
]

// Interactive Matrix Component
function InteractiveMatrix() {
  const [hoveredCell, setHoveredCell] = useState<{ axis: string; dimension: string } | null>(null)
  const [selectedCell, setSelectedCell] = useState<{ axis: string; dimension: string } | null>(null)

  const axes = VIVASS_AXES
  const dimensions = BIOPSYCHO_DIMENSIONS

  const handleCellHover = (axis: string, dimension: string) => {
    setHoveredCell({ axis, dimension })
  }

  const handleCellClick = (axis: string, dimension: string) => {
    setSelectedCell(
      selectedCell?.axis === axis && selectedCell.dimension === dimension
        ? null
        : { axis, dimension },
    )
  }

  const getIntersectionExamples = (axis: string, dimension: string) => {
    const examples: Record<string, Record<string, string[]>> = {
      VIDA: {
        BIO: ['Hábitos saudáveis', 'Exames preventivos', 'Vacinação', 'Primeiros socorros'],
        PSICO: ['Autoestima', 'Regulação emocional', 'Mindfulness', 'Bem-estar subjetivo'],
        SOCIAL: ['Convivência familiar', 'Rede de apoio', 'Participação comunitária', 'Voluntariado'],
        AMBIENTAL: ['Espaços de lazer', 'Qualidade do ar', 'Áreas verdes', 'Segurança viária'],
      },
      VALORES: {
        BIO: ['Respeito ao corpo', 'Consentimento corporal', 'Diversidade corporal', 'Saúde reprodutiva'],
        PSICO: ['Empatia', 'Autoconhecimento', 'Ética pessoal', 'Tomada de decisão'],
        SOCIAL: ['Cidadania ativa', 'Democracia escolar', 'Justiça restaurativa', 'Convivência'],
        AMBIENTAL: ['Responsabilidade socioambiental', 'Consumo consciente', 'Patrimônio cultural', 'Território'],
      },
      APRENDIZADO: {
        BIO: ['Neuroplasticidade', 'Sono e memória', 'Movimento e cognição', 'Alimentação e foco'],
        PSICO: ['Metacognição', 'Mentalidade de crescimento', 'Autorregulação', 'Curiosidade'],
        SOCIAL: ['Aprendizagem colaborativa', 'Tutoria entre pares', 'Projetos comunitários', 'Mediação'],
        AMBIENTAL: ['Sala de aula verde', 'Território educativo', 'Tecnologia sustentável', 'Clima escolar'],
      },
      SAUDE: {
        BIO: ['Vigilância epidemiológica', 'Promoção da saúde', 'Prevenção de agravos', 'Atendimento'],
        PSICO: ['Saúde mental escolar', 'Acolhimento psicológico', 'Prevenção ao suicídio', 'Redução de danos'],
        SOCIAL: ['Determinantes sociais', 'Equidade em saúde', 'Participação social', 'Controle social'],
        AMBIENTAL: ['Vigilância ambiental', 'Saneamento escolar', 'Climatização', 'Ergonomia'],
      },
      SUSTENTABILIDADE: {
        BIO: ['Alimentação escolar', 'Horta pedagógica', 'Compostagem', 'Resíduos orgânicos'],
        PSICO: ['Ecopsicologia', 'Conexão com natureza', 'Ecoansiedade', 'Esperança ativa'],
        SOCIAL: ['Agenda 2030', 'ODS na escola', 'Justiça climática', 'Comunidades sustentáveis'],
        AMBIENTAL: ['Gestão de resíduos', 'Eficiência energética', 'Água e esgoto', 'Biodiversidade'],
      },
    }
    return examples[axis]?.[dimension] || ['Ações integradas', 'Projetos transversais', 'Evidências pedagógicas', 'Indicadores compostos']
  }

  const selectedAxis = axes.find(axis => axis.key === selectedCell?.axis)
  const selectedDimension = dimensions.find(dimension => dimension.key === selectedCell?.dimension)

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-emerald-950/5 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-gradient-to-r from-emerald-50/80 via-white to-green-50/70 px-5 py-5 dark:border-slate-700 dark:from-emerald-950/40 dark:via-slate-900 dark:to-green-950/30 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Explore as interseções</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Selecione uma célula para ver exemplos de ações integradas.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-slate-800 dark:text-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {axes.length * dimensions.length} possibilidades
        </div>
      </div>

      <div className="overflow-x-auto p-4 sm:p-6">
        <table className="w-full min-w-[760px] border-separate border-spacing-2">
          <thead>
            <tr>
              <th className="w-36 px-2 pb-2 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                Eixo VIVASS
              </th>
              {dimensions.map((dimension) => (
                <th key={dimension.key} className="px-2 pb-2">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${dimension.color} text-white shadow-sm`}>
                      <dimension.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 sm:text-sm">
                      {dimension.label}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {axes.map((axis) => {
              const AxisIcon = axis.icon
              const rowIsActive = selectedCell?.axis === axis.key
              return (
                <tr key={axis.key}>
                  <th scope="row" className="px-2 py-1 text-left">
                    <div className={`flex items-center gap-2 rounded-xl px-2 py-3 transition-colors ${rowIsActive ? 'bg-emerald-50 dark:bg-emerald-950/40' : ''}`}>
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${axis.color} text-white`}>
                        <AxisIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{axis.label}</span>
                    </div>
                  </th>
                  {dimensions.map((dimension) => {
                    const cellIsSelected = selectedCell?.axis === axis.key && selectedCell.dimension === dimension.key
                    const cellIsHighlighted = cellIsSelected || selectedCell?.axis === axis.key || selectedCell?.dimension === dimension.key
                    const examples = getIntersectionExamples(axis.key, dimension.key)
                    return (
                      <td key={`${axis.key}-${dimension.key}`} className="p-0">
                        <button
                          type="button"
                          className={`group relative flex min-h-24 w-full flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                            cellIsSelected
                              ? 'border-emerald-500 bg-emerald-50 shadow-md shadow-emerald-500/10 ring-2 ring-emerald-500/20 dark:border-emerald-400 dark:bg-emerald-950/50'
                              : cellIsHighlighted
                                ? 'border-emerald-200 bg-emerald-50/60 hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-emerald-900 dark:bg-emerald-950/20'
                                : 'border-slate-200 bg-slate-50/80 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/70 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30'
                          }`}
                          onMouseEnter={() => handleCellHover(axis.key, dimension.key)}
                          onMouseLeave={() => setHoveredCell(null)}
                          onFocus={() => handleCellHover(axis.key, dimension.key)}
                          onBlur={() => setHoveredCell(null)}
                          onClick={() => handleCellClick(axis.key, dimension.key)}
                          aria-label={`${axis.label} com dimensão ${dimension.label}: ${examples.slice(0, 2).join(', ')}`}
                          aria-pressed={cellIsSelected}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${axis.color}`} />
                              <span className={`h-2 w-2 rounded-full bg-gradient-to-br ${dimension.color}`} />
                            </span>
                            <ArrowRight className={`h-4 w-4 text-emerald-600 transition-all dark:text-emerald-400 ${hoveredCell?.axis === axis.key && hoveredCell.dimension === dimension.key ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} aria-hidden="true" />
                          </span>
                          <span className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {examples.slice(0, 2).join(' · ')}
                          </span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-200 px-5 py-5 dark:border-slate-700 sm:px-7">
        {selectedCell && selectedAxis && selectedDimension ? (
          <div key={`${selectedCell.axis}-${selectedCell.dimension}`} className="animate-slide-up">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Interseção selecionada
                </p>
                <h4 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {selectedAxis.label} <span className="text-emerald-600 dark:text-emerald-400">×</span> {selectedDimension.label}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
              >
                Limpar seleção
              </button>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {getIntersectionExamples(selectedCell.axis, selectedCell.dimension).map((example) => (
                <div key={example} className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2.5 text-sm text-slate-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-slate-200">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  {example}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
              <MousePointer className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Escolha uma combinação na matriz para descobrir ideias e ações possíveis.</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Animated Counter
function AnimatedCounter({ value, suffix = '', duration = 2000, delay = 0 }: { value: number; suffix?: string; duration?: number; delay?: number }) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry?.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return
    const startTime = Date.now() + delay
    const animate = () => {
      const elapsed = Date.now() - startTime
      if (elapsed < 0) {
        requestAnimationFrame(animate)
        return
      }
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(value * eased))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [isVisible, value, duration, delay])

  return (
    <div ref={ref} className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-emerald-600 to-green-700 bg-clip-text text-transparent">
      {count.toLocaleString()}{suffix}
    </div>
  )
}

// Floating Particles Background
function FloatingParticles({ count = 30 }: { count?: number }) {
  const particles = useRef<Array<{ x: number; y: number; size: number; speed: number; delay: number; color: string }>>([])

  useEffect(() => {
    const greenPalette = ['#3fae7f', '#5fc795', '#8fdbb4', '#166149', '#1f7a5b']
    particles.current = Array.from({ length: count }, (_, index) => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 20 + 10,
      delay: Math.random() * 5,
      color: greenPalette[index % greenPalette.length] ?? '#3fae7f',
    }))
  }, [count])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.current.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full opacity-30 animate-float"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.speed}s`,
          }}
        />
      ))}
    </div>
  )
}

// Scroll Progress Indicator
function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(scrollTop / docHeight)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div
      className="fixed top-0 left-0 right-0 h-1 bg-transparent z-50 pointer-events-none"
      role="progressbar"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-gradient-to-r from-emerald-500 to-green-600 origin-left transform transition-transform duration-100"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  )
}

// Theme Toggle
function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light')
    }
    const syncStoredTheme = (event: StorageEvent) => {
      if (event.key !== 'theme') return
      const saved = event.newValue
      const next = saved === 'dark' || saved === 'light'
        ? saved
        : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      document.documentElement.classList.toggle('dark', next === 'dark')
      document.documentElement.style.colorScheme = next
      syncTheme()
    }

    window.addEventListener('vivass-theme-change', syncTheme)
    window.addEventListener('storage', syncStoredTheme)
    return () => {
      window.removeEventListener('vivass-theme-change', syncTheme)
      window.removeEventListener('storage', syncStoredTheme)
    }
  }, [])

  const toggle = () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    document.documentElement.style.colorScheme = next
    try {
      localStorage.setItem('theme', next)
    } catch (error) {
      console.warn('Não foi possível salvar a preferência de tema neste navegador.', error)
    }
    window.dispatchEvent(new Event('vivass-theme-change'))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="relative w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-all hover:border-emerald-300 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
      aria-label={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
      title={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
    >
      <Sun className="absolute w-5 h-5 text-amber-500 transition-all duration-300" style={{ opacity: theme === 'light' ? 1 : 0, transform: theme === 'light' ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0)' }} />
      <Moon className="absolute w-5 h-5 text-emerald-500 transition-all duration-300" style={{ opacity: theme === 'dark' ? 1 : 0, transform: theme === 'dark' ? 'rotate(0deg) scale(1)' : 'rotate(90deg) scale(0)' }} />
    </button>
  )
}

// Custom icons for theme toggle
function Sun({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function Moon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

// Hero Section with Interactive Elements
function Hero() {
  const [scrolled, setScrolled] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [showScrollHint, setShowScrollHint] = useState(true)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setShowScrollHint(false), 8000)
    return () => clearTimeout(timer)
  }, [])

  const scrollToNext = () => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      ref={scrollRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-sand-50 via-[#fffefa] to-sand-100 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900"
      aria-labelledby="hero-title"
    >
      <FloatingParticles count={40} />

      {/* Gradient Orbs */}
      <div
        className="absolute z-[1] h-[32rem] w-[32rem] rounded-full pointer-events-none blur-3xl transition-transform duration-500 ease-out"
        style={{
          left: `calc(${mousePos.x * 100}% - 16rem)`,
          top: `calc(${mousePos.y * 100}% - 16rem)`,
          background: 'radial-gradient(circle, rgba(63,174,127,0.14) 0%, rgba(143,219,180,0.06) 40%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-500/15 via-transparent to-green-600/15 rounded-full blur-3xl animate-pulse-slow" style={{ transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 30}px)` }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-teal-500/15 via-transparent to-cyan-600/15 rounded-full blur-3xl animate-pulse-slow delay-1000" style={{ transform: `translate(${mousePos.x * -20}px, ${mousePos.y * -20}px)` }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-r from-emerald-500/8 via-transparent to-teal-500/8 rounded-full blur-3xl" style={{ transform: `translate(-50%, -50%) translate(${mousePos.x * 50}px, ${mousePos.y * 50}px)` }} />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-30 pointer-events-none animate-grid-drift" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M60 0H0v60h60z' fill='none' stroke='%231f7a5b' stroke-opacity='0.07' stroke-width='0.5'/%3E%3C/svg%3E")`,
        backgroundSize: '60px 60px',
      }} />

      <div className="relative z-10 px-6 py-20 max-w-7xl mx-auto">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 mb-8 animate-slide-up">
            <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              BIOPSICOSSOCIAL INTEGRADA • Não é apenas educação integrada
            </span>
          </div>

          {/* Main Title */}
          <h1
            id="hero-title"
            className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-emerald-600 to-green-700 dark:from-white dark:via-emerald-400 dark:to-green-500 bg-clip-text text-transparent mb-6 animate-slide-up"
            style={{ animationDelay: '100ms' }}
          >
            VIVASS
          </h1>

          <p
            className="text-xl md:text-2xl lg:text-3xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto animate-slide-up"
            style={{ animationDelay: '200ms' }}
          >
            Plataforma de Gestão para
            <br />
            <strong className="bg-gradient-to-r from-emerald-600 to-green-700 bg-clip-text text-transparent">
              BIOPSICOSSOCIAL INTEGRADA
            </strong>
          </p>

          <p
            className="text-lg md:text-xl text-slate-500 dark:text-slate-400 mb-12 max-w-2xl mx-auto animate-slide-up"
            style={{ animationDelay: '300ms' }}
          >
            Vida, Valores, Aprendizado, Saúde e Sustentabilidade —
            cruzados com as 4 dimensões do modelo biopsicossocial:
            Biológico, Psicológico, Social e Ambiental.
          </p>

          {/* Stats Preview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12 animate-slide-up" style={{ animationDelay: '350ms' }}>
            <div className="group text-center p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10 dark:hover:border-emerald-700">
              <AnimatedCounter value={20} suffix="+" duration={1500} delay={0} />
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Interseções</p>
            </div>
            <div className="group text-center p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10 dark:hover:border-emerald-700">
              <AnimatedCounter value={5} suffix="+" duration={1500} delay={200} />
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Eixos VIVASS</p>
            </div>
            <div className="group text-center p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10 dark:hover:border-emerald-700">
              <AnimatedCounter value={4} suffix="+" duration={1500} delay={400} />
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Dimensões</p>
            </div>
            <div className="group text-center p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10 dark:hover:border-emerald-700">
              <AnimatedCounter value={8} suffix="+" duration={1500} delay={600} />
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Módulos</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '400ms' }}>
            <Link
              to="/login"
              className="group px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 text-white font-semibold text-lg shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
            >
              Acessar a Plataforma
              <ArrowRight className="ml-2 w-5 h-5 inline-block group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#matrix"
              className="px-8 py-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-slate-300 dark:focus:ring-slate-600"
            >
              Explorar o Modelo
            </a>
          </div>

          {/* Trust indicators */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 dark:text-slate-500 animate-fade-in" style={{ animationDelay: '500ms' }}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">LGPD Compliant</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">RBAC por Vínculo</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Auditoria Completa</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Zero Dados Sensíveis</span>
            </div>
          </div>

          {/* Scroll indicator */}
          {showScrollHint && (
            <button
              onClick={scrollToNext}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              aria-label="Rolar para próxima seção"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

// Biopsychosocial Model Section with Interactive Cards
function BiopsychosocialModel() {
  const [expandedDimension, setExpandedDimension] = useState<string | null>(null)

  return (
    <Section id="biopsychosocial" className="py-24 md:py-32 relative">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-4">
            O MODELO
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Biopsicossocial Integrada:
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-green-700 bg-clip-text text-transparent">
              4 Dimensões × 5 Eixos = 20 Interseções
            </span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Não reduza o estudante a notas. O modelo biopsicossocial reconhece que desenvolvimento
            humano acontece na intersecção de quatro dimensões inseparáveis — e o VIVASS
            estrutura toda a gestão escolar sobre essa base científica.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {BIOPSYCHO_DIMENSIONS.map((dim) => (
            <Card
              key={dim.key}
              className={`relative overflow-hidden group ${dim.bg} ${dim.border} transition-all duration-500 cursor-pointer ${expandedDimension === dim.key ? 'ring-2 shadow-xl z-10' : ''}`}
              style={{
                borderColor: expandedDimension === dim.key ? dim.color.split(' ')[0]?.replace('500', '400') : undefined,
              }}
              onClick={() => setExpandedDimension(expandedDimension === dim.key ? null : dim.key)}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-transparent to-current/10 rounded-bl-full transition-opacity group-hover:opacity-100" style={{ '--tw-gradient-from': dim.color.split(' ')[0] } as React.CSSProperties} />
              <div className="relative z-10 p-6 h-full flex flex-col">
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 ${dim.color} transition-transform group-hover:scale-110`}>
                  <dim.icon className="w-7 h-7 text-white" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{dim.label}</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 flex-1">{dim.subtitle}</p>
                <div className="flex flex-wrap gap-1.5">
                  {dim.subDimensions.map((sub, i) => (
                    <span
                      key={sub}
                      className="px-2 py-1 text-xs rounded-full bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-current/20 font-medium"
                      style={{ borderColor: dim.color.split(' ')[0]?.replace('500', '300'), color: dim.color.split(' ')[0]?.replace('500', '700') }}
                    >
                      {sub}
                    </span>
                  ))}
                </div>
                {expandedDimension === dim.key && (
                  <div className="mt-4 pt-4 border-t border-current/20 animate-slide-up" style={{ borderColor: dim.color.split(' ')[0]?.replace('500', '200') }}>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Cruzando com os 5 eixos VIVASS:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {VIVASS_AXES.map((axis) => (
                        <span
                          key={axis.key}
                          className="px-2 py-1 text-xs rounded-full font-medium"
                          style={{
                            background: `linear-gradient(135deg, ${axis.color.split(' ')[0]?.replace('500', '100')} 0%, ${dim.color.split(' ')[0]?.replace('500', '100')} 100%)`,
                            borderColor: axis.color.split(' ')[0]?.replace('500', '300'),
                            color: axis.color.split(' ')[0]?.replace('500', '700'),
                          }}
                        >
                          {axis.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Interactive Matrix Preview */}
        <div className="relative">
          <h3 className="text-center text-2xl font-bold text-slate-900 dark:text-white mb-8">
            Matriz Interativa: Eixos × Dimensões
          </h3>
          <InteractiveMatrix />
        </div>
      </Container>
    </Section>
  )
}

// Axes Section
function AxesSection() {
  return (
    <Section id="axes" className="py-24 md:py-32 bg-sand-100 dark:bg-slate-900 relative overflow-hidden">
      <FloatingParticles count={20} />
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-4">
            OS 5 EIXOS VIVASS
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Cada eixo é um pilar da formação integral
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Cruzados com as 4 dimensões biopsicossociais, formam uma matriz de 20 interseções
            para planejamento, execução e avaliação de cada ação escolar.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VIVASS_AXES.map((axis, index) => (
            <Card
              key={axis.key}
              className={`relative overflow-hidden group hover:shadow-xl transition-all duration-500 hover:-translate-y-1 ${index % 2 === 0 ? 'animate-slide-up' : 'animate-slide-up'}`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-current/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" style={{ '--tw-gradient-from': axis.color.split(' ')[0] } as React.CSSProperties} />
              <div className="relative z-10 p-6 h-full flex flex-col">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${axis.color} transition-transform group-hover:scale-110`}>
                  <axis.icon className="w-8 h-8 text-white" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">{axis.label}</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 flex-1">{axis.description}</p>
                <div className="flex items-center gap-2 text-sm font-medium" style={{ color: axis.color.split(' ')[0] }}>
                  <Zap className="w-4 h-4" />
                  <span>4 dimensões × 4 subdimensões = 16 interseções por eixo</span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-slate-500 dark:text-slate-400 mb-4">
            Cada projeto e atividade no VIVASS é classificado por:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-medium">Eixo</span>
            <span className="text-slate-400">×</span>
            <span className="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 font-medium">Dimensão</span>
            <span className="text-slate-400">=</span>
            <span className="px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 font-medium font-bold">20 Interseções</span>
          </div>
        </div>
      </Container>
    </Section>
  )
}

// Modules Section with Interactive Cards
function ModulesSection() {
  const { user } = useAuth()
  const [hoveredModule, setHoveredModule] = useState<string | null>(null)

  const canSee = (permission: Permission) => {
    if (!user) return true
    return user.memberships.some(m => m.permissions.includes(permission))
  }

  return (
    <Section id="modules" className="py-24 md:py-32 relative">
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-4">
            MÓDULOS DA PLATAFORMA
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Módulos especializados,<br />
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              integração nativa
            </span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Cada módulo respeita o RBAC por vínculo institucional. Dados nunca cruzam
            escolas. Auditoria em toda escrita. Zero dados sensíveis expostos no frontend.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((module, index) => (
            <Card
              key={module.name}
              className={`relative overflow-hidden group transition-all duration-500 ${hoveredModule === module.name ? 'shadow-2xl ring-2 ring-blue-500/30 z-10 scale-[1.02]' : 'hover:shadow-xl hover:-translate-y-1'}`}
              onMouseEnter={() => setHoveredModule(module.name)}
              onMouseLeave={() => setHoveredModule(null)}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-transparent to-blue-500/10 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 p-6 h-full flex flex-col">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 mb-4 transition-transform group-hover:scale-110">
                  <module.icon className="w-6 h-6 text-white" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{module.name}</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6 flex-1">{module.description}</p>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:gap-3 transition-all">
                  <MousePointer className="w-4 h-4" />
                  <span>Ver demonstração</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 translate-x-1 transition-all" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  )
}

// Differentials Section
function Differentials() {
  const diffs = [
    {
      icon: Shield,
      title: 'RBAC por Vínculo Institucional',
      desc: 'Permissões baseadas no papel na escola (gestor, professor, família...), não no e-mail. Desativar vínculo = corte imediato de acesso.',
    },
    {
      icon: Brain,
      title: 'Modelo Biopsicossocial Nativo',
      desc: 'Única plataforma que estrutura projetos, atividades e diagnósticos nas 4 dimensões × 5 eixos. Não é adaptação — é a base.',
    },
    {
      icon: Users,
      title: 'LGPD por Design',
      desc: 'Consentimentos granulares (Dados, Imagem, Saúde), solicitações de titular automatizadas, auditoria imutável, zero dados sensíveis no front.',
    },
    {
      icon: BarChart3,
      title: 'Agregados, Nunca Individuais',
      desc: 'Painel mostra apenas agregados por eixo/dimensão. Zero score, zero ranking, zero diagnóstico automatizado de estudante.',
    },
    {
      icon: Zap,
      title: 'Refresh Rotativo + Detecção de Reuso',
      desc: 'Access token 15min + refresh token opaco 30 dias com rotação. Reuso de token revogado = revogação total de sessões (anti-hijack).',
    },
    {
      icon: Globe,
      title: 'Multi-instituição Nativo',
      desc: 'Cada escola nasce com espaço de dados isolado. Superadmin gerencia rede. Zero vazamento cross-tenant — testado automatizadamente.',
    },
  ]

  return (
    <Section id="differentials" className="py-24 md:py-32 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
      <FloatingParticles count={15} />
      <Container>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-4">
            DIFERENCIAIS TÉCNICOS
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Por que o VIVASS é diferente
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Não é um sistema genérico adaptado. Foi construído do zero para o modelo
            biopsicossocial integrado, com segurança, auditoria e LGPD no core.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {diffs.map((diff, index) => (
            <Card
              key={diff.title}
              className="relative overflow-hidden group hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-transparent to-emerald-500/10 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10 p-6 h-full">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 mb-4 transition-transform group-hover:scale-110">
                  <diff.icon className="w-6 h-6 text-white" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{diff.title}</h3>
                <p className="text-slate-600 dark:text-slate-300">{diff.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </Section>
  )
}

// CTA Section
function CTASection() {
  const { user } = useAuth()

  return (
    <Section className="py-24 md:py-32 relative overflow-hidden">
      <FloatingParticles count={25} />
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 via-transparent to-green-700/10" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2260%22 height%3D%2260%22 viewBox%3D%220 0 60 60%22 xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath d%3D%22M30 0L60 30L30 60L0 30Z%22 fill%3D%22%23ef4444%22 fill-opacity%3D%220.03%22/%3E%3C/svg%3E')] opacity-50" />

      <Container>
        <div className="relative z-10 text-center max-w-3xl mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-medium mb-4">
            PRONTO PARA COMEÇAR
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
            Implemente a gestão biopsicossocial<br />
            <span className="bg-gradient-to-r from-emerald-600 to-green-700 bg-clip-text text-transparent">
              na sua rede de ensino
            </span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 mb-10 max-w-2xl mx-auto">
            Desenvolvimento local (SQLite) → Produção (Supabase PostgreSQL).
            Deploy em minutos. LGPD, RBAC, auditoria e modelo biopsicossocial incluídos.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="group px-10 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 text-white font-semibold text-lg shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
            >
              {user ? 'Acessar Painel' : 'Testar Plataforma'}
              <ArrowRight className="ml-2 w-5 h-5 inline-block group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-10 py-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all duration-300 hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-slate-300 dark:focus:ring-slate-600"
            >
              Ver no GitHub
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-400 dark:text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Open Source (MIT)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Deploy em 5 min</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">Supabase Ready</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium">LGPD Ready</span>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}

// Footer
function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-12 relative overflow-hidden">
      <FloatingParticles count={10} />
      <Container>
        <div className="grid md:grid-cols-4 gap-8 mb-8 relative z-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                <span className="text-white font-extrabold text-xl">V</span>
              </div>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">VIVASS</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">
              Plataforma de Gestão para Biopsicossocial Integrada.
              Vida, Valores, Aprendizado, Saúde e Sustentabilidade —
              cruzados com Biológico, Psicológico, Social e Ambiental.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Módulos</h4>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400 text-sm">
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Estudantes & Turmas</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Projetos & Atividades</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Planos & Diagnósticos</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Relatórios & Portal</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Recursos</h4>
            <ul className="space-y-2 text-slate-500 dark:text-slate-400 text-sm">
              <li><a href="https://github.com" target="_blank" rel="noopener" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">GitHub</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Documentação</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">LGPD & Segurança</a></li>
              <li><a href="#modules" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Roadmap</a></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            © 2024 VIVASS. Biopsicossocial Integrada — não é apenas educação integrada.
          </p>
          <div className="flex items-center gap-4">
            <a href="https://github.com" target="_blank" rel="noopener" className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" aria-label="GitHub">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  )
}

// Main Landing Page
export default function LandingPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const theme = savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : prefersDark ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    window.dispatchEvent(new Event('vivass-theme-change'))
    document.documentElement.style.scrollBehavior = 'smooth'
  }, [])

  if (!mounted) {
    return (
      <div className="min-h-screen bg-sand-50 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">Carregando VIVASS...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-sand-50 dark:bg-slate-900 text-slate-900 dark:text-white antialiased">
      <ScrollProgress />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <Container>
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                <span className="text-white font-extrabold text-xl">V</span>
              </div>
              <span className="font-extrabold text-xl text-slate-900 dark:text-white">VIVASS</span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <a href="#biopsychosocial" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">O Modelo</a>
              <a href="#axes" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Eixos</a>
              <a href="#matrix" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Matriz</a>
              <a href="#modules" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Módulos</a>
              <a href="#differentials" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Diferenciais</a>
              <ThemeToggle />
              <Link to="/login" className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-green-700 text-white font-semibold text-sm hover:shadow-lg transition-shadow">
                Acessar
              </Link>
            </div>
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <Link to="/login" className="rounded-lg bg-gradient-to-r from-emerald-600 to-green-700 px-3 py-2 text-sm font-semibold text-white shadow-sm">
                Acessar
              </Link>
            </div>
          </div>
        </Container>
      </nav>

      <main>
        <Hero />
        <BiopsychosocialModel />
        <AxesSection />
        <ModulesSection />
        <Differentials />
        <CTASection />
      </main>

      <Footer />

      {/* Scroll to top button */}
      <button
        className="fixed bottom-8 right-8 w-12 h-12 rounded-full bg-gradient-to-r from-emerald-600 to-green-700 text-white shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-emerald-500/30"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Voltar ao topo"
      >
        <ChevronDown className="w-6 h-6 rotate-180" />
      </button>
    </div>
  )
}