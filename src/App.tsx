import { startTransition, type CSSProperties, type FormEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  CirclePlay,
  Eye,
  EyeOff,
  FileText,
  Files,
  Flag,
  Lightbulb,
  LockKeyhole,
  LogOut,
  Minus,
  MoreHorizontal,
  PauseCircle,
  Plus,
  Settings2,
  Share2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { DebatePanel } from './components/DebatePanel'
import { ShareModal } from './components/ShareModal'
import { PersonaManager } from './components/PersonaManager'
import { FilesPanel } from './components/FilesPanel'
import { SessionReport } from './components/SessionReport'
import { NewSessionModal } from './components/NewSessionModal'
import { UserPage } from './components/UserPage'
import {
  currentUser,
  debateOrder,
  debateScripts,
  defaultAccessLevel,
  defaultPermissionLevel,
  defaultQuery,
  genericThinkingSteps,
  initialResponseOrder,
  mockFiles,
  mockInvitees,
  mockPersonas,
  personaRelations,
  personaResponseContent,
  sessionVerdict,
  shareLink,
  thinkingSteps,
} from './data/mockBoardroom'
import type {
  AccessLevel,
  CurrentUser,
  Invitee,
  Leaning,
  PermissionLevel,
  Persona,
  SessionFile,
  SessionLogEntry,
} from './types'

type SessionStatus = 'LIVE' | 'ABORTED' | 'COMPLETE' | 'READY'
type SessionPhase = 'initial' | 'debate' | 'complete'
type PageMode = 'current' | 'history' | 'replays' | 'settings' | 'profile'

const DEMO_CREDENTIALS = {
  id: 'admin@aiboardroom.local',
  password: 'Boardroom2026',
}

const INITIAL_SESSION_TITLE = 'Should we acquire NovaMetric for $120M?'

function resetPersonas(selectedIds: Set<string>): Persona[] {
  return mockPersonas.map((persona) => ({
    ...persona,
    isSelected: selectedIds.has(persona.id),
    isActiveSpeaker: false,
    status: selectedIds.has(persona.id) ? 'Thinking' : 'Waiting',
    take: '—',
    reasons: [`${persona.role} is analyzing the uploaded context.`],
    counsel: 'Awaiting response.',
    timeLabel: 'Queued',
    debateStatus: 'Listening for board signals',
    hasRetry: false,
  }))
}

function normalizeTopic(topic: string) {
  return topic.replace(/\s+/g, ' ').trim()
}

function formatLeaning(leaning?: Leaning) {
  if (leaning === 'For') {
    return 'Support'
  }

  if (leaning === 'Against') {
    return 'Oppose'
  }

  return 'Conditional'
}

/** Spelled-out job title, falling back so it never just repeats the short code. */
function personaTitle(persona: Persona) {
  if (persona.title) {
    return persona.title
  }

  return persona.role === persona.shortRole ? persona.expertise : persona.role
}

function leaningTone(leaning?: Leaning) {
  if (leaning === 'For') {
    return 'support'
  }

  if (leaning === 'Against') {
    return 'oppose'
  }

  return 'conditional'
}

/** Derives the small uppercase eyebrow above the session title from the topic itself. */
function deriveKicker(title: string) {
  const cleaned = normalizeTopic(title).replace(/[?!.]+$/, '')
  const stopWords = new Set([
    'should', 'we', 'the', 'a', 'an', 'is', 'are', 'do', 'does', 'can', 'could',
    'would', 'will', 'to', 'for', 'of', 'and', 'or', 'our', 'us', 'it', 'this',
    'that', 'in', 'on', 'at', 'by', 'with', 'be', 'how', 'what', 'why', 'when',
  ])

  const words = cleaned
    .split(' ')
    .filter((word) => word.length > 2 && !stopWords.has(word.toLowerCase()))
    .filter((word) => !/^[$\d]/.test(word))
    .slice(0, 2)

  return words.length > 0 ? `${words.join(' ')} Decision` : 'Session Decision'
}

type LoginScreenProps = {
  loginId: string
  password: string
  errorMessage: string
  onLoginIdChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function LoginScreen({
  loginId,
  password,
  errorMessage,
  onLoginIdChange,
  onPasswordChange,
  onSubmit,
}: LoginScreenProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const loginHighlights = ['Multi-agent review', 'Live debate record', 'Evidence-linked verdict']

  return (
    <div className="login-shell">
      <div className="login-panel">
        <div className="login-copy">
          <div className="login-crest" aria-hidden="true">
            <div className="login-crest__rings">
              <span className="login-crest__ring login-crest__ring--outer" />
              <span className="login-crest__ring login-crest__ring--inner" />
              <span className="login-crest__core">AB</span>
            </div>
            <div className="login-crest__caption">
              <span>AI Boardroom</span>
              <small>Decision system</small>
            </div>
          </div>

          <div className="login-copy__content">
            <span className="hero-kicker">Executive Access</span>
            <h1>
              <span className="login-title-prefix">Sign in to the</span>{' '}
              <span className="login-title-mark">AI Boardroom</span>
            </h1>
            <p>
              A structured AI decision room for executive review, debate, and final recommendation.
            </p>

            <div className="login-highlights login-highlights--compact">
              {loginHighlights.map((item) => (
                <span key={item} className="login-highlight-chip">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card__header">
            <span className="panel-kicker">Welcome Back</span>
            <p>Enter your boardroom credentials to continue.</p>
          </div>

          <form className="login-form" onSubmit={onSubmit}>
            <label className="login-field">
              <span className="micro-label">Login ID</span>
              <div className="login-input">
                <UserRound size={16} />
                <input
                  value={loginId}
                  onChange={(event) => onLoginIdChange(event.target.value)}
                  placeholder="Boardroom ID"
                />
              </div>
            </label>

            <label className="login-field">
              <span className="micro-label">Password</span>
              <div className="login-input">
                <LockKeyhole size={16} />
                <input
                  type={isPasswordVisible ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => onPasswordChange(event.target.value)}
                  placeholder="Password"
                />
                <button
                  type="button"
                  className="login-input__reveal"
                  aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={isPasswordVisible}
                  onClick={() => setIsPasswordVisible((current) => !current)}
                >
                  {isPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {errorMessage ? <p className="login-error">{errorMessage}</p> : null}

            <button type="submit" className="primary-button login-submit">
              Enter Boardroom
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [personas, setPersonas] = useState<Persona[]>(mockPersonas)
  const [files, setFiles] = useState<SessionFile[]>(mockFiles)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isPersonaManagerOpen, setIsPersonaManagerOpen] = useState(false)
  const [isFilesOpen, setIsFilesOpen] = useState(false)
  const [isNewSessionOpen, setIsNewSessionOpen] = useState(false)
  const [selectedFileId, setSelectedFileId] = useState<string | null>(mockFiles[0]?.id ?? null)
  const [selectedPersonaId, setSelectedPersonaId] = useState<string | null>(mockPersonas[0]?.id ?? null)
  const [query, setQuery] = useState(defaultQuery)
  const [sessionTitle, setSessionTitle] = useState(INITIAL_SESSION_TITLE)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('READY')
  const [sessionPhase, setSessionPhase] = useState<SessionPhase>('initial')
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [accessLevel, setAccessLevel] = useState<AccessLevel>(defaultAccessLevel)
  const [permissionLevel, setPermissionLevel] =
    useState<PermissionLevel>(defaultPermissionLevel)
  const [invitees, setInvitees] = useState<Invitee[]>(mockInvitees)
  const [inviteDraft, setInviteDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [activeNavId, setActiveNavId] = useState<'current' | 'history' | 'settings' | 'profile'>(
    'current',
  )
  const [selectedSpeakerIndex, setSelectedSpeakerIndex] = useState(0)
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null)
  const [streamedDebates, setStreamedDebates] = useState<Record<string, string>>({})
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamLabel, setStreamLabel] = useState('Awaiting debate phase')
  const [autoScroll, setAutoScroll] = useState(true)
  const [pageMode, setPageMode] = useState<PageMode>('current')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loginId, setLoginId] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isSessionBooting, setIsSessionBooting] = useState(false)
  const [user, setUser] = useState<CurrentUser>(currentUser)
  const [sessionHistory, setSessionHistory] = useState<SessionLogEntry[]>([])
  const [thinkingTick, setThinkingTick] = useState(0)
  const [newSessionDraft, setNewSessionDraft] = useState('')
  const [isOverflowOpen, setIsOverflowOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState(
    'Sign in, then start a new boardroom session from the left navigation.',
  )

  const timerRef = useRef<number | null>(null)
  const timeoutRefs = useRef<number[]>([])
  const overflowRef = useRef<HTMLDivElement | null>(null)

  const selectedPersonas = useMemo(
    () => personas.filter((persona) => persona.isSelected),
    [personas],
  )

  const orderedSelectedPersonas = useMemo(
    () =>
      initialResponseOrder
        .map((id) => selectedPersonas.find((persona) => persona.id === id))
        .filter((persona): persona is Persona => Boolean(persona)),
    [selectedPersonas],
  )

  const debateQueue = useMemo(
    () =>
      debateOrder
        .map((id) => selectedPersonas.find((persona) => persona.id === id))
        .filter((persona): persona is Persona => Boolean(persona)),
    [selectedPersonas],
  )

  const respondedPersonas = useMemo(
    () =>
      selectedPersonas.filter((persona) =>
        ['Responded', 'Debating', 'Complete'].includes(persona.status),
      ),
    [selectedPersonas],
  )

  const panelSpeaker = debateQueue[selectedSpeakerIndex] ?? debateQueue[0] ?? null
  const upcomingSpeaker = activeSpeakerId
    ? debateQueue[debateQueue.findIndex((persona) => persona.id === activeSpeakerId) + 1]
    : debateQueue[0]
  const activeDebateText = panelSpeaker ? streamedDebates[panelSpeaker.id] ?? '' : ''
  const currentCommander =
    (activeSpeakerId
      ? selectedPersonas.find((persona) => persona.id === activeSpeakerId)
      : null) ??
    orderedSelectedPersonas.find((persona) => persona.status === 'Thinking') ??
    orderedSelectedPersonas.find((persona) => persona.status === 'Waiting') ??
    orderedSelectedPersonas.find((persona) => persona.status === 'Debating') ??
    panelSpeaker ??
    selectedPersonas[0] ??
    null

  const fallbackPersonaId =
    activeSpeakerId ?? currentCommander?.id ?? orderedSelectedPersonas[0]?.id ?? null

  const selectedPersona =
    selectedPersonas.find((persona) => persona.id === selectedPersonaId) ??
    selectedPersonas.find((persona) => persona.id === fallbackPersonaId) ??
    null

  const selectedCount = selectedPersonas.length
  const respondedCount = respondedPersonas.length
  const formattedTimer = new Date(timerSeconds * 1000).toISOString().slice(14, 19)
  const decisionTemperature =
    sessionPhase === 'complete'
      ? 'Resolved'
      : sessionPhase === 'debate'
        ? 'Contested'
        : respondedCount > Math.max(2, Math.floor(selectedCount / 2))
          ? 'Building Consensus'
          : 'Forming Positions'

  const supportCount = respondedPersonas.filter((persona) => persona.leaning === 'For').length
  const conditionalCount = respondedPersonas.filter(
    (persona) => persona.leaning === 'Conditional',
  ).length
  const opposeCount = respondedPersonas.filter((persona) => persona.leaning === 'Against').length

  const focusEvidence = selectedPersona
    ? (personaRelations[selectedPersona.id]?.evidenceFileIds ?? [])
        .map((fileId) => files.find((file) => file.id === fileId))
        .filter((file): file is SessionFile => Boolean(file))
    : []

  const keyThemes = respondedPersonas
    .flatMap((persona) => persona.reasons.slice(0, 1))
    .slice(0, 3)

  const sessionSummary =
    pageMode === 'current'
      ? `${respondedCount} of ${selectedCount} participants responded. ${decisionTemperature}.`
      : actionMessage

  const sessionKicker = deriveKicker(sessionTitle)

  const isPersonaPending =
    selectedPersona?.status === 'Thinking' || selectedPersona?.status === 'Waiting'

  const hasPendingPersona = selectedPersonas.some(
    (persona) => persona.status === 'Thinking' || persona.status === 'Waiting',
  )

  /** Rotating, role-specific line shown while an agent is still forming its position. */
  function thinkingLine(persona: Persona) {
    const steps = thinkingSteps[persona.id] ?? genericThinkingSteps
    const offset = orderedSelectedPersonas.findIndex((item) => item.id === persona.id)
    return steps[(thinkingTick + Math.max(offset, 0)) % steps.length]
  }

  const tallies = [
    { id: 'support', label: 'Support', count: supportCount, icon: ThumbsUp },
    { id: 'conditional', label: 'Conditional', count: conditionalCount, icon: Minus },
    { id: 'oppose', label: 'Oppose', count: opposeCount, icon: ThumbsDown },
  ] as const

  const navItems = [
    {
      id: 'current',
      label: 'Current Session',
      description: sessionTitle,
      icon: CirclePlay,
    },
    {
      id: 'history',
      label: 'Session Report',
      description: 'Recommendation and evidence',
      icon: FileText,
    },
    {
      id: 'settings',
      label: 'Settings',
      description: 'Sharing, files, and controls',
      icon: Settings2,
    },
  ] as const

  useEffect(() => {
    document.documentElement.dataset.theme = 'light'
  }, [])

  useEffect(() => {
    if (!hasPendingPersona) {
      return
    }

    const intervalId = window.setInterval(() => {
      setThinkingTick((current) => current + 1)
    }, 1500)

    return () => window.clearInterval(intervalId)
  }, [hasPendingPersona])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }

      timeoutRefs.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    if (!selectedPersonas.length) {
      setSelectedPersonaId(null)
      return
    }

    if (selectedPersonaId && selectedPersonas.some((persona) => persona.id === selectedPersonaId)) {
      return
    }

    setSelectedPersonaId(fallbackPersonaId)
  }, [fallbackPersonaId, selectedPersonaId, selectedPersonas])

  useEffect(() => {
    if (!activeSpeakerId) {
      return
    }

    const liveIndex = debateQueue.findIndex((persona) => persona.id === activeSpeakerId)
    if (liveIndex >= 0) {
      setSelectedSpeakerIndex(liveIndex)
      setSelectedPersonaId(activeSpeakerId)
    }
  }, [activeSpeakerId, debateQueue])

  useEffect(() => {
    if (!isOverflowOpen) {
      return
    }

    function handlePointerDown(event: MouseEvent) {
      if (!overflowRef.current?.contains(event.target as Node)) {
        setIsOverflowOpen(false)
      }
    }

    window.addEventListener('mousedown', handlePointerDown)
    return () => window.removeEventListener('mousedown', handlePointerDown)
  }, [isOverflowOpen])

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      const target = event.target
      const isTextField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        (target instanceof HTMLElement && target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setIsOverflowOpen(false)
        setNewSessionDraft('')
        setIsNewSessionOpen(true)
        return
      }

      if (isTextField) {
        return
      }

      if (event.key === '[') {
        setSelectedSpeakerIndex((current) => (current > 0 ? current - 1 : current))
      } else if (event.key === ']') {
        setSelectedSpeakerIndex((current) =>
          current < debateQueue.length - 1 ? current + 1 : current,
        )
      } else if (event.key === '/') {
        event.preventDefault()
        setIsOverflowOpen(false)
        setIsNewSessionOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeydown)
    return () => window.removeEventListener('keydown', handleKeydown)
  }, [debateQueue.length])

  function clearLiveTimers() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }

    timeoutRefs.current.forEach((id) => window.clearTimeout(id))
    timeoutRefs.current = []
  }

  function queueTimeout(callback: () => void, delay: number) {
    const timeoutId = window.setTimeout(callback, delay)
    timeoutRefs.current.push(timeoutId)
  }

  function startTimer() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
    }

    timerRef.current = window.setInterval(() => {
      setTimerSeconds((current) => current + 1)
    }, 1000)
  }

  function prepareNewSession(topic?: string) {
    if (selectedCount === 0) {
      setActionMessage('Select at least one persona before provisioning a new session.')
      return
    }

    const normalizedTopic = topic ? normalizeTopic(topic) : ''

    clearLiveTimers()
    setIsOverflowOpen(false)
    setIsSessionBooting(true)
    setSessionStatus('READY')
    setSessionPhase('initial')
    setTimerSeconds(0)
    setSelectedSpeakerIndex(0)
    setActiveSpeakerId(null)
    setStreamedDebates({})
    setIsStreaming(false)
    setStreamLabel('Preparing session runtime')

    if (normalizedTopic) {
      setQuery(normalizedTopic)
      setSessionTitle(normalizedTopic)
    }

    const selectedIds = new Set(selectedPersonas.map((persona) => persona.id))
    setPersonas(resetPersonas(selectedIds))
    setSelectedPersonaId(initialResponseOrder.find((id) => selectedIds.has(id)) ?? null)
    setActionMessage('Provisioning a fresh boardroom and syncing the selected executive panel...')

    setSessionHistory((current) => [
      {
        id: `session-${Date.now()}`,
        title: normalizedTopic || sessionTitle,
        startedAt: new Date().toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        participantCount: selectedIds.size,
      },
      ...current,
    ])

    queueTimeout(() => {
      setActionMessage('Indexing attached files and building the opening response queue...')
    }, 450)

    queueTimeout(() => {
      setActionMessage('Session is live. Initial positions are now being requested from the board.')
      setIsSessionBooting(false)
      startLiveSession()
    }, 1300)
  }

  function startDebateFlow(selectedIds: string[]) {
    const queue = debateOrder.filter((id) => selectedIds.includes(id))
    setSessionPhase('debate')
    setActionMessage('Debate phase has started. CFO is speaking first and GC follows second.')

    const runSpeaker = (speakerIndex: number) => {
      const speakerId = queue[speakerIndex]

      if (!speakerId) {
        setActiveSpeakerId(null)
        setSessionPhase('complete')
        setSessionStatus('COMPLETE')
        setIsStreaming(false)
        setStreamLabel('Debate completed')
        clearLiveTimers()
        setPersonas((current) =>
          current.map((persona) =>
            persona.isSelected
              ? {
                  ...persona,
                  status: 'Complete',
                  isActiveSpeaker: false,
                  debateStatus: 'Final counsel logged',
                }
              : { ...persona, isActiveSpeaker: false },
          ),
        )
        setActionMessage(
          'All dummy responses have completed. Review details, open the report, or start a new session.',
        )
        return
      }

      const fallbackPersona = mockPersonas.find((persona) => persona.id === speakerId)
      const fallbackResponse = personaResponseContent[speakerId]
      const script =
        debateScripts[speakerId] ??
        [
          fallbackResponse?.take ?? fallbackPersona?.take,
          fallbackResponse?.counsel
            ? `Final counsel: ${fallbackResponse.counsel}`
            : 'Final counsel recorded.',
        ]
          .filter(Boolean)
          .join('\n\n')
      const words = script.split(' ')
      let tokenIndex = 0

      setActiveSpeakerId(speakerId)
      setSelectedSpeakerIndex(speakerIndex)
      setSelectedPersonaId(speakerId)
      setStreamedDebates((current) => ({ ...current, [speakerId]: '' }))
      setIsStreaming(true)
      setStreamLabel(`Streaming ${speakerId.toUpperCase()} rebuttal`)
      setPersonas((current) =>
        current.map((persona) => {
          if (!persona.isSelected) {
            return persona
          }

          if (persona.id === speakerId) {
            return {
              ...persona,
              status: 'Debating',
              isActiveSpeaker: true,
              debateStatus: 'Rebuttal live',
            }
          }

          return {
            ...persona,
            isActiveSpeaker: false,
            status: persona.status === 'Debating' ? 'Responded' : persona.status,
          }
        }),
      )

      const intervalId = window.setInterval(() => {
        if (tokenIndex >= words.length) {
          window.clearInterval(intervalId)
          setIsStreaming(false)
          setStreamLabel(`${speakerId.toUpperCase()} final counsel logged`)
          setPersonas((current) =>
            current.map((persona) =>
              persona.id === speakerId
                ? {
                    ...persona,
                    status: 'Complete',
                    isActiveSpeaker: false,
                    debateStatus: 'Final counsel logged',
                  }
                : persona,
            ),
          )
          queueTimeout(() => runSpeaker(speakerIndex + 1), 700)
          return
        }

        const chunk = words[tokenIndex]
        tokenIndex += 1
        setStreamedDebates((current) => ({
          ...current,
          [speakerId]: `${current[speakerId] ?? ''}${current[speakerId] ? ' ' : ''}${chunk}`,
        }))
      }, 65)

      timeoutRefs.current.push(intervalId)
    }

    queueTimeout(() => runSpeaker(0), 500)
  }

  function startLiveSession() {
    if (selectedCount === 0) {
      setActionMessage('Select at least one persona before starting the live demo.')
      return
    }

    clearLiveTimers()

    const selectedIds = new Set(selectedPersonas.map((persona) => persona.id))
    const orderedIds = initialResponseOrder.filter((id) => selectedIds.has(id))

    setSessionStatus('LIVE')
    setSessionPhase('initial')
    setTimerSeconds(0)
    setSelectedSpeakerIndex(0)
    setActiveSpeakerId(null)
    setStreamedDebates({})
    setIsStreaming(false)
    setStreamLabel('Initial positions streaming')
    setActionMessage('Live dummy stream started. CFO will respond first, then GC.')
    setPersonas(resetPersonas(selectedIds))
    startTimer()

    orderedIds.forEach((personaId, index) => {
      queueTimeout(() => {
        const response = personaResponseContent[personaId]
        if (!response) {
          return
        }

        setPersonas((current) =>
          current.map((persona) =>
            persona.id === personaId
              ? {
                  ...persona,
                  ...response,
                  status: 'Responded',
                  debateStatus:
                    personaId === 'cfo'
                      ? 'First speaker in queue'
                      : personaId === 'gc'
                        ? 'Second speaker in queue'
                        : 'Awaiting debate handoff',
                }
              : persona,
          ),
        )
      }, 900 + index * 850)
    })

    queueTimeout(() => startDebateFlow(orderedIds), 900 + orderedIds.length * 850 + 650)
  }

  function handleRetry(personaId: string) {
    const response = personaResponseContent[personaId]
    if (!response) {
      return
    }

    setPersonas((current) =>
      current.map((persona) =>
        persona.id === personaId
          ? { ...persona, ...response, status: 'Responded', debateStatus: 'Recovered via retry' }
          : persona,
      ),
    )
  }

  function togglePersona(personaId: string) {
    setPersonas((current) =>
      current.map((persona) =>
        persona.id === personaId ? { ...persona, isSelected: !persona.isSelected } : persona,
      ),
    )
  }

  function handleSelectAll() {
    setPersonas((current) => current.map((persona) => ({ ...persona, isSelected: true })))
    setActionMessage('All eight personas are selected for the next run.')
  }

  function handleClearSelection() {
    setPersonas((current) =>
      current.map((persona, index) => ({ ...persona, isSelected: index === 0 })),
    )
    setSelectedSpeakerIndex(0)
    setSelectedPersonaId(mockPersonas[0]?.id ?? null)
    setActionMessage('Selection reduced to a single lead persona.')
  }

  function handleRemoveFile(fileId: string) {
    setFiles((current) => {
      const nextFiles = current.filter((file) => file.id !== fileId)
      setSelectedFileId(nextFiles[0]?.id ?? null)
      return nextFiles
    })
    setActionMessage('File removed from this local dummy session.')
  }

  async function handleCopyLink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareLink)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  function handleAddInvitee() {
    const normalized = inviteDraft.trim()
    if (!normalized) {
      return
    }

    setInvitees((current) => [
      ...current,
      {
        id: normalized.toLowerCase(),
        email: normalized,
      },
    ])
    setInviteDraft('')
  }

  function handlePreviousSpeaker() {
    setSelectedSpeakerIndex((current) => (current > 0 ? current - 1 : current))
  }

  function handleNextSpeaker() {
    setSelectedSpeakerIndex((current) =>
      current < debateQueue.length - 1 ? current + 1 : current,
    )
  }

  function handleAddContext() {
    const nextFile: SessionFile = {
      id: `notes-${Date.now()}`,
      name: 'Founder-Call-Notes.txt',
      extension: 'TXT',
      size: '34 KB',
      uploadedAt: 'Just now',
      status: 'Extracted',
      extractedState: '6 notes synchronized into the room',
      content: `Founder call notes

- Team is open to milestone-based consideration on price
- Key engineering leaders want clarity on roadmap ownership
- Enterprise customers value NovaMetric's benchmark data highly`,
    }

    setFiles((current) => [...current, nextFile])
    setSelectedFileId(nextFile.id)
    setActionMessage('A new dummy context file was added and is ready to inspect.')
  }

  function openReportPage() {
    setActiveNavId('history')
    setPageMode('history')
    setIsOverflowOpen(false)
    setActionMessage('The full session report is open with every agent response and the board verdict.')
  }

  function openReplayPage() {
    setPageMode('replays')
    setActiveNavId('current')
    setIsOverflowOpen(false)
    setActionMessage('Replay mode lets you step through the preserved debate in speaking order.')
  }

  function handleAbortOrRestart() {
    if (sessionStatus === 'LIVE') {
      clearLiveTimers()
      setIsSessionBooting(false)
      setSessionStatus('ABORTED')
      setIsStreaming(false)
      setActiveSpeakerId(null)
      setStreamLabel('Session paused locally')
      setActionMessage('Session stopped. Existing dummy content stays visible.')
      return
    }

    prepareNewSession()
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      loginId.trim() === DEMO_CREDENTIALS.id &&
      loginPassword === DEMO_CREDENTIALS.password
    ) {
      setIsAuthenticated(true)
      setLoginError('')
      setActionMessage('Access granted. Start a new session to provision the boardroom.')
      return
    }

    setLoginError('Incorrect ID or password. Use the demo credentials shown on the card.')
  }

  function handleLogout() {
    clearLiveTimers()
    setIsSessionBooting(false)
    setIsOverflowOpen(false)
    setIsAuthenticated(false)
    setSessionStatus('READY')
    setPageMode('current')
    setActiveNavId('current')
  }

  function openProfilePage() {
    setActiveNavId('profile')
    setPageMode('profile')
    setIsOverflowOpen(false)
    setActionMessage('Your profile is open with workspace activity and session preferences.')
  }

  function handleSidebarSelect(id: 'current' | 'history' | 'settings') {
    setActiveNavId(id)
    setIsOverflowOpen(false)

    if (id === 'history') {
      openReportPage()
      setIsFilesOpen(false)
      return
    }

    if (id === 'settings') {
      setPageMode('settings')
      setActionMessage('Workspace settings are open with sharing, file access, and session behavior controls.')
      return
    }

    setPageMode('current')
    setActionMessage('Returned to the live workspace.')
  }

  function handleSelectPersona(personaId: string) {
    setSelectedPersonaId(personaId)
    const queueIndex = debateQueue.findIndex((persona) => persona.id === personaId)
    if (queueIndex >= 0) {
      setSelectedSpeakerIndex(queueIndex)
    }
  }

  function handleSubmitNewSession() {
    const normalizedTopic = normalizeTopic(newSessionDraft)
    if (!normalizedTopic) {
      return
    }

    setIsNewSessionOpen(false)
    setNewSessionDraft('')
    startTransition(() => {
      setPageMode('current')
      setActiveNavId('current')
    })
    prepareNewSession(normalizedTopic)
  }

  function getEvidenceForPersona(personaId: string) {
    return (personaRelations[personaId]?.evidenceFileIds ?? [])
      .map((fileId) => files.find((file) => file.id === fileId))
      .filter((file): file is SessionFile => Boolean(file))
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen
        loginId={loginId}
        password={loginPassword}
        errorMessage={loginError}
        onLoginIdChange={setLoginId}
        onPasswordChange={setLoginPassword}
        onSubmit={handleLogin}
      />
    )
  }

  return (
    <div className="app-shell">
      <Sidebar
        navItems={navItems}
        activeId={activeNavId}
        onNewSession={() => {
          setIsOverflowOpen(false)
          setNewSessionDraft('')
          setIsNewSessionOpen(true)
        }}
        onSelect={handleSidebarSelect}
        onProfileClick={openProfilePage}
        isProfileActive={pageMode === 'profile'}
        user={user}
      />

      <main className="workspace">
        <header className="topbar">
          <div className="status-cluster">
            <span
              className={`status-indicator status-indicator--${
                isSessionBooting ? 'preparing' : sessionStatus.toLowerCase()
              }`}
            >
              <span className="status-indicator__dot" aria-hidden="true" />
              {isSessionBooting ? 'Preparing' : sessionStatus}
            </span>
            <span className="timer">{formattedTimer}</span>
          </div>

          <div className="topbar-actions">
            <button type="button" className="ghost-button" onClick={() => setIsShareOpen(true)}>
              <Share2 size={16} />
              Share
            </button>

            <div className="overflow-wrap" ref={overflowRef}>
              <button
                type="button"
                className="ghost-button square"
                aria-expanded={isOverflowOpen}
                aria-label="Open more actions"
                onClick={() => setIsOverflowOpen((current) => !current)}
              >
                <MoreHorizontal size={16} />
              </button>

              {isOverflowOpen ? (
                <div className="overflow-menu">
                  <button type="button" onClick={openReplayPage}>
                    <CirclePlay size={15} />
                    Replay View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOverflowOpen(false)
                      setIsPersonaManagerOpen(true)
                    }}
                  >
                    <UserRound size={15} />
                    Manage Participants
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOverflowOpen(false)
                      setIsFilesOpen(true)
                    }}
                  >
                    <Files size={15} />
                    View Files
                  </button>
                  <button type="button" onClick={handleAddContext}>
                    <Plus size={15} />
                    Add Context
                  </button>
                  <button type="button" onClick={handleAbortOrRestart}>
                    <PauseCircle size={15} />
                    {sessionStatus === 'LIVE' ? 'Pause Session' : 'Run Current Session'}
                  </button>
                  <button type="button" onClick={handleLogout}>
                    <LogOut size={15} />
                    Log Out
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {pageMode === 'current' ? (
          <>
            <section className="workspace-panel session-header">
              <div className="session-header__top">
                <div className="session-header__copy">
                  <span className="panel-kicker">{sessionKicker}</span>
                  <h1>{sessionTitle}</h1>
                  <p className="session-header__query">{query}</p>
                </div>

                <div className="session-header__tools">
                  <button
                    type="button"
                    className="ghost-button compact"
                    onClick={() => setIsPersonaManagerOpen(true)}
                  >
                    <UserRound size={14} />
                    {selectedCount} participant{selectedCount === 1 ? '' : 's'}
                  </button>
                  <button
                    type="button"
                    className="ghost-button compact"
                    onClick={() => setIsFilesOpen(true)}
                  >
                    <Files size={14} />
                    {files.length} file{files.length === 1 ? '' : 's'}
                  </button>
                </div>
              </div>

              <div className="tally-bar" role="group" aria-label="Response summary">
                {tallies.map((tally) => (
                  <div key={tally.id} className={`tally tally--${tally.id}`}>
                    <span className="tally__icon" aria-hidden="true">
                      <tally.icon size={17} />
                    </span>
                    <div className="tally__body">
                      <p className="tally__headline">
                        <strong>{tally.count}</strong> {tally.label}
                      </p>
                      <span
                        className="tally__meter"
                        style={
                          {
                            '--progress-width': `${(tally.count / Math.max(selectedCount, 1)) * 100}%`,
                          } as CSSProperties
                        }
                      />
                    </div>
                  </div>
                ))}

                <div className="tally tally--responded">
                  <div className="tally__body">
                    <p className="tally__headline tally__headline--count">
                      {respondedCount} / {selectedCount}
                    </p>
                    <span className="tally__caption">Responded</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="session-layout">
              <article className="workspace-panel participant-card">
                <div className="participant-card__header">
                  <span className="panel-kicker">Board Positions</span>
                  <button
                    type="button"
                    className="ghost-button compact"
                    onClick={() => setIsPersonaManagerOpen(true)}
                  >
                    Edit
                  </button>
                </div>

                <div className="participant-list">
                  {orderedSelectedPersonas.map((persona) => {
                    const Icon = persona.icon
                    const isActive = selectedPersona?.id === persona.id
                    const hasResponded =
                      persona.status === 'Responded' ||
                      persona.status === 'Debating' ||
                      persona.status === 'Complete'
                    const responseLabel = hasResponded
                      ? formatLeaning(persona.leaning)
                      : persona.status
                    const tone = hasResponded ? leaningTone(persona.leaning) : 'pending'

                    return (
                      <button
                        key={persona.id}
                        type="button"
                        className={`participant-row${isActive ? ' participant-row--active' : ''}`}
                        aria-current={isActive ? 'true' : undefined}
                        aria-label={`${persona.shortRole}, ${personaTitle(persona)}, ${responseLabel}`}
                        onClick={() => handleSelectPersona(persona.id)}
                      >
                        <span className="participant-row__accent" aria-hidden="true" />
                        <span className="participant-row__avatar" aria-hidden="true">
                          <Icon size={16} />
                        </span>
                        <span className="participant-row__copy">
                          <strong>{persona.shortRole}</strong>
                          <span>{personaTitle(persona)}</span>
                        </span>
                        <span
                          className={`participant-row__status tone-${tone}${
                            hasResponded ? '' : ' participant-row__status--pending'
                          }`}
                        >
                          <span className="tone-dot" aria-hidden="true" />
                          {responseLabel}
                        </span>
                        <ChevronRight
                          size={15}
                          className="participant-row__chevron"
                          aria-hidden="true"
                        />
                      </button>
                    )
                  })}
                </div>
              </article>

              <article className="workspace-panel detail-card">
                {selectedPersona ? (
                  <>
                    <div className="detail-card__header">
                      <div className="detail-card__identity">
                        <span className="detail-card__avatar" aria-hidden="true">
                          {(() => {
                            const Icon = selectedPersona.icon
                            return <Icon size={20} />
                          })()}
                        </span>
                        <div>
                          <h2>{selectedPersona.shortRole}</h2>
                          <p>{personaTitle(selectedPersona)}</p>
                        </div>
                      </div>

                      <span
                        className={`leaning-chip tone-${
                          selectedPersona.status === 'Responded' ||
                          selectedPersona.status === 'Debating' ||
                          selectedPersona.status === 'Complete'
                            ? leaningTone(selectedPersona.leaning)
                            : 'pending'
                        }`}
                      >
                        <span className="tone-dot" aria-hidden="true" />
                        {selectedPersona.status === 'Responded' ||
                        selectedPersona.status === 'Debating' ||
                        selectedPersona.status === 'Complete'
                          ? formatLeaning(selectedPersona.leaning)
                          : selectedPersona.status}
                      </span>
                    </div>

                    {isPersonaPending ? (
                      <div className="thinking-state">
                        <p className="thinking-state__line" aria-live="polite">
                          <span className="thinking-dots" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                          </span>
                          <span key={thinkingLine(selectedPersona)} className="thinking-state__text">
                            {thinkingLine(selectedPersona)}
                          </span>
                        </p>
                        <div className="skeleton-block">
                          <span className="skeleton-line skeleton-line--lg" />
                          <span className="skeleton-line skeleton-line--md" />
                          <span className="skeleton-line skeleton-line--sm" />
                        </div>
                      </div>
                    ) : (
                      <p className="detail-card__summary">
                        {selectedPersona.isActiveSpeaker && activeDebateText
                          ? activeDebateText
                          : selectedPersona.take}
                        {selectedPersona.isActiveSpeaker && isStreaming ? (
                          <span className="streaming-caret" aria-hidden="true" />
                        ) : null}
                      </p>
                    )}

                    <div className="detail-card__section">
                      <span className="micro-label">Key Points</span>
                      {isPersonaPending ? (
                        <div className="skeleton-block">
                          <span className="skeleton-line skeleton-line--md" />
                          <span className="skeleton-line skeleton-line--sm" />
                          <span className="skeleton-line skeleton-line--xs" />
                        </div>
                      ) : (
                        <ul className="detail-list detail-list--checked">
                          {selectedPersona.reasons.map((reason) => (
                            <li key={reason}>
                              <CircleCheck size={15} aria-hidden="true" />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="detail-card__section">
                      <span className="micro-label">Recommendation</span>
                      {isPersonaPending ? (
                        <div className="skeleton-block">
                          <span className="skeleton-line skeleton-line--md" />
                        </div>
                      ) : (
                        <div className="recommendation-box">
                          <Lightbulb size={16} aria-hidden="true" />
                          <p>{selectedPersona.counsel}</p>
                        </div>
                      )}
                    </div>

                    {focusEvidence.length > 0 ? (
                      <div className="detail-card__section detail-card__section--evidence">
                        <span className="micro-label">Supporting Files</span>
                        <div className="evidence-list">
                          {focusEvidence.map((file) => (
                            <button
                              key={file.id}
                              type="button"
                              className="evidence-item"
                              onClick={() => {
                                setSelectedFileId(file.id)
                                setIsFilesOpen(true)
                              }}
                            >
                              <strong>{file.name}</strong>
                              <span>{file.extractedState}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    <div className="detail-card__footer">
                      <span>{selectedPersona.timeLabel}</span>
                      {selectedPersona.hasRetry ? (
                        <button
                          type="button"
                          className="inline-button"
                          onClick={() => handleRetry(selectedPersona.id)}
                        >
                          Retry response
                        </button>
                      ) : (
                        <span>{selectedPersona.debateStatus ?? 'Signal stable'}</span>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="detail-card__empty">
                    <h2>No participant selected</h2>
                    <p>Select a board member from the left list to review their position.</p>
                  </div>
                )}
              </article>
            </section>

            <section className="workspace-panel synthesis-card">
              <span className="panel-kicker">Board Synthesis</span>

              <div className="synthesis-grid">
                <article className="synthesis-panel synthesis-panel--agreement">
                  <h3>
                    <CircleCheck size={16} aria-hidden="true" />
                    Overall Summary
                  </h3>
                  <p>{sessionPhase === 'complete' ? sessionVerdict.summary : sessionSummary}</p>
                </article>

                <article className="synthesis-panel synthesis-panel--concern">
                  <h3>
                    <Lightbulb size={16} aria-hidden="true" />
                    Key Themes
                  </h3>
                  <ul className="detail-list">
                    {(keyThemes.length > 0 ? keyThemes : sessionVerdict.rationale).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>

                <article className="synthesis-panel synthesis-panel--condition">
                  <h3>
                    <Flag size={16} aria-hidden="true" />
                    Next Steps
                  </h3>
                  <ol className="detail-list detail-list--numbered">
                    {sessionVerdict.conditions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ol>
                </article>

                <article className="primary-action-panel">
                  <button
                    type="button"
                    className="primary-button primary-button--large"
                    onClick={openReportPage}
                  >
                    <Sparkles size={16} aria-hidden="true" />
                    <span>Generate Recommendation</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <p>
                    AI will synthesize all positions into a final recommendation with every response
                    and supporting file.
                  </p>
                </article>
              </div>
            </section>
          </>
        ) : pageMode === 'history' ? (
          <SessionReport
            query={query}
            sessionStatus={sessionStatus}
            sessionPhase={sessionPhase}
            formattedTimer={formattedTimer}
            personas={selectedPersonas}
            files={files}
            verdict={sessionVerdict}
            getEvidenceForPersona={getEvidenceForPersona}
            onOpenFile={(fileId) => {
              setSelectedFileId(fileId)
              setIsFilesOpen(true)
            }}
            onReturnToWorkspace={() => {
              setPageMode('current')
              setActiveNavId('current')
              setActionMessage('Returned to the live workspace.')
            }}
          />
        ) : pageMode === 'profile' ? (
          <UserPage
            user={user}
            sessionTitle={sessionTitle}
            sessionStatus={sessionStatus}
            formattedTimer={formattedTimer}
            selectedCount={selectedCount}
            respondedCount={respondedCount}
            fileCount={files.length}
            inviteeCount={invitees.length}
            supportCount={supportCount}
            conditionalCount={conditionalCount}
            opposeCount={opposeCount}
            sessionHistory={sessionHistory}
            autoScroll={autoScroll}
            accessLevel={accessLevel}
            permissionLevel={permissionLevel}
            onUserChange={setUser}
            onToggleAutoScroll={() => {
              setAutoScroll((current) => !current)
              setActionMessage(
                `Auto-scroll turned ${!autoScroll ? 'on' : 'off'} for the current session.`,
              )
            }}
            onAccessLevelChange={setAccessLevel}
            onPermissionChange={setPermissionLevel}
            onOpenSession={() => {
              setPageMode('current')
              setActiveNavId('current')
              setActionMessage('Returned to the live workspace.')
            }}
            onOpenReport={openReportPage}
          />
        ) : pageMode === 'replays' ? (
          <section className="aux-page">
            <div className="aux-grid">
              <article className="workspace-panel">
                <span className="panel-kicker">Replay View</span>
                <h2>Step through the debate in speaking order</h2>
                <p className="aux-copy">
                  Review each rebuttal, inspect preserved speaker order, and keep the live session
                  data intact while you navigate.
                </p>

                <div className="participant-list participant-list--replay">
                  {debateQueue.map((persona, index) => {
                    const Icon = persona.icon
                    const isActive = panelSpeaker?.id === persona.id

                    return (
                      <button
                        key={persona.id}
                        type="button"
                        className={`participant-row${isActive ? ' participant-row--active' : ''}`}
                        style={{ '--persona-accent': persona.color } as CSSProperties}
                        onClick={() => setSelectedSpeakerIndex(index)}
                      >
                        <span className="participant-row__accent" />
                        <span className="participant-row__avatar">
                          <Icon size={15} />
                        </span>
                        <span className="participant-row__copy">
                          <strong>{persona.shortRole}</strong>
                          <span>{persona.debateStatus ?? persona.status}</span>
                        </span>
                        <span className="participant-row__status">#{index + 1}</span>
                      </button>
                    )
                  })}
                </div>
              </article>

              <div className="aux-stack">
                {panelSpeaker ? (
                  <DebatePanel
                    activeSpeaker={panelSpeaker}
                    upcomingSpeaker={upcomingSpeaker}
                    debateText={activeDebateText}
                    isStreaming={isStreaming && panelSpeaker.id === activeSpeakerId}
                    streamLabel={streamLabel}
                    onPrevious={handlePreviousSpeaker}
                    onNext={handleNextSpeaker}
                  />
                ) : null}

                <article className="workspace-panel">
                  <span className="panel-kicker">Speaker Position</span>
                  <h2>{panelSpeaker?.role ?? 'No speaker selected'}</h2>
                  <p className="aux-copy">
                    {panelSpeaker?.take ?? 'Choose a speaker to inspect the preserved position.'}
                  </p>
                </article>
              </div>
            </div>
          </section>
        ) : (
          <section className="aux-page">
            <div className="aux-grid aux-grid--settings">
              <article className="workspace-panel">
                <span className="panel-kicker">Workspace Controls</span>
                <h2>Manage session behavior</h2>
                <p className="aux-copy">
                  Open sharing tools, inspect source files, toggle live behavior, and run the
                  current session again without leaving the workspace.
                </p>

                <div className="utility-list">
                  <button
                    type="button"
                    className="utility-row"
                    onClick={() => {
                      setAutoScroll((current) => !current)
                      setActionMessage(`Auto-scroll turned ${!autoScroll ? 'on' : 'off'} for the current session.`)
                    }}
                  >
                    <div>
                      <strong>Auto-scroll</strong>
                      <span>Keep the debate panel pinned to live updates.</span>
                    </div>
                    <span className="status-tag">{autoScroll ? 'On' : 'Off'}</span>
                  </button>

                  <button type="button" className="utility-row" onClick={() => setIsShareOpen(true)}>
                    <div>
                      <strong>Share session</strong>
                      <span>Open invite, access, and copy-link controls.</span>
                    </div>
                    <span className="status-tag">Open</span>
                  </button>

                  <button type="button" className="utility-row" onClick={() => setIsFilesOpen(true)}>
                    <div>
                      <strong>View files</strong>
                      <span>Inspect every attached file and extraction state.</span>
                    </div>
                    <span className="status-tag">{files.length} files</span>
                  </button>

                  <button
                    type="button"
                    className="utility-row"
                    onClick={() => setIsPersonaManagerOpen(true)}
                  >
                    <div>
                      <strong>Manage participants</strong>
                      <span>Choose who joins the next boardroom run.</span>
                    </div>
                    <span className="status-tag">{selectedCount}</span>
                  </button>

                  <button type="button" className="utility-row" onClick={handleAddContext}>
                    <div>
                      <strong>Add context</strong>
                      <span>Append another mock source file to the session.</span>
                    </div>
                    <span className="status-tag">New</span>
                  </button>

                  <button type="button" className="utility-row" onClick={handleAbortOrRestart}>
                    <div>
                      <strong>{sessionStatus === 'LIVE' ? 'Pause session' : 'Run current session'}</strong>
                      <span>Control the timer and active debate stream.</span>
                    </div>
                    <span className="status-tag">{sessionStatus}</span>
                  </button>
                </div>
              </article>

              <article className="workspace-panel">
                <span className="panel-kicker">Share Defaults</span>
                <h2>Current access and audience</h2>
                <div className="settings-metrics">
                  <div>
                    <small>Access</small>
                    <strong>{accessLevel}</strong>
                  </div>
                  <div>
                    <small>Role</small>
                    <strong>{permissionLevel}</strong>
                  </div>
                  <div>
                    <small>Invitees</small>
                    <strong>{invitees.length}</strong>
                  </div>
                  <div>
                    <small>Status</small>
                    <strong>{sessionStatus}</strong>
                  </div>
                </div>

                <div className="invite-chips settings-invitees">
                  {invitees.map((invitee) => (
                    <span key={invitee.id} className="invite-chip">
                      {invitee.email}
                    </span>
                  ))}
                </div>
              </article>
            </div>
          </section>
        )}
      </main>

      <NewSessionModal
        isOpen={isNewSessionOpen}
        value={newSessionDraft}
        isSubmitting={isSessionBooting}
        onClose={() => setIsNewSessionOpen(false)}
        onChange={setNewSessionDraft}
        onSubmit={handleSubmitNewSession}
      />

      <ShareModal
        isOpen={isShareOpen}
        shareLink={shareLink}
        accessLevel={accessLevel}
        permissionLevel={permissionLevel}
        invitees={invitees}
        copied={copied}
        inviteDraft={inviteDraft}
        onClose={() => setIsShareOpen(false)}
        onCopy={handleCopyLink}
        onAccessLevelChange={setAccessLevel}
        onPermissionChange={setPermissionLevel}
        onInviteDraftChange={setInviteDraft}
        onAddInvitee={handleAddInvitee}
        onRemoveInvitee={(inviteeId) =>
          setInvitees((current) => current.filter((invitee) => invitee.id !== inviteeId))
        }
      />

      <PersonaManager
        isOpen={isPersonaManagerOpen}
        personas={personas}
        onClose={() => setIsPersonaManagerOpen(false)}
        onTogglePersona={togglePersona}
        onSelectAll={handleSelectAll}
        onClearSelection={handleClearSelection}
      />

      <FilesPanel
        isOpen={isFilesOpen}
        files={files}
        selectedFileId={selectedFileId}
        onClose={() => setIsFilesOpen(false)}
        onRemoveFile={handleRemoveFile}
        onSelectFile={setSelectedFileId}
      />
    </div>
  )
}

export default App
