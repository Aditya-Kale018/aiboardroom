import type { CSSProperties, FormEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  ChevronDown,
  CirclePlay,
  Files,
  LockKeyhole,
  LogOut,
  PauseCircle,
  Plus,
  Send,
  Settings2,
  Share2,
  UserRound,
} from 'lucide-react'
import { Sidebar } from './components/Sidebar'
import { PersonaCard } from './components/PersonaCard'
import { DebatePanel } from './components/DebatePanel'
import { ShareModal } from './components/ShareModal'
import { PersonaManager } from './components/PersonaManager'
import { FilesPanel } from './components/FilesPanel'
import { SessionReport } from './components/SessionReport'
import { PersonaAvatar } from './components/PersonaAvatar'
import { UserPage } from './components/UserPage'
import {
  currentUser,
  debateOrder,
  debateScripts,
  defaultAccessLevel,
  defaultPermissionLevel,
  defaultQuery,
  initialResponseOrder,
  mockFiles,
  mockInvitees,
  mockPersonas,
  personaRelations,
  personaResponseContent,
  sessionVerdict,
  shareLink,
  sidebarNav,
} from './data/mockBoardroom'
import type {
  AccessLevel,
  CurrentUser,
  Invitee,
  PermissionLevel,
  Persona,
  SessionFile,
  SessionLogEntry,
} from './types'

type SessionStatus = 'LIVE' | 'ABORTED' | 'COMPLETE' | 'READY'
type SessionPhase = 'initial' | 'debate' | 'complete'
type ViewMode = 'briefing' | 'floor' | 'record'
type PageMode = 'new' | 'history' | 'replays' | 'personas' | 'settings' | 'profile'
const DEMO_CREDENTIALS = {
  id: 'admin@aiboardroom.local',
  password: 'Boardroom2026',
}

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
  const loginSteps = [
    {
      number: '01',
      title: 'Independent review',
      description: 'Eight specialist executives examine your brief from their own discipline.',
    },
    {
      number: '02',
      title: 'Board debate',
      description: 'They challenge assumptions, compare evidence, and record a practical verdict.',
    },
  ]

  return (
    <div className="login-shell" data-testid="auth-gate">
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
            <span className="hero-kicker">Your executive decision room</span>
            <h1>Eight perspectives. One clearer decision.</h1>
            <p>
              Bring a proposal, question, or document. AI Boardroom turns it into a structured
              executive review you can follow from first take to final counsel.
            </p>

            <ol className="login-steps" aria-label="How AI Boardroom works">
              {loginSteps.map((step) => (
                <li key={step.number} className="login-step">
                  <span className="login-step__number" aria-hidden="true">
                    {step.number}
                  </span>
                  <span className="login-step__copy">
                    <strong>{step.title}</strong>
                    <span>{step.description}</span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="login-roster" aria-label="Boardroom specialists">
              Technology · Finance · Legal · Marketing · Operations · Data · Security · People
            </p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card__header">
            <span className="panel-kicker">Private session</span>
            <h2>Take your seat.</h2>
            <p>Enter the demo credentials below and bring your first decision to the table.</p>
          </div>

          <form className="login-form" onSubmit={onSubmit}>
            <label className="login-field">
              <span className="micro-label">Login ID</span>
              <div className="login-input">
                <UserRound size={16} />
                <input
                  aria-label="Login ID"
                  autoComplete="username"
                  data-testid="login-id"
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
                  aria-label="Password"
                  autoComplete="current-password"
                  data-testid="login-password"
                  type="password"
                  value={password}
                  onChange={(event) => onPasswordChange(event.target.value)}
                  placeholder="Password"
                />
              </div>
            </label>

            {errorMessage ? (
              <p className="login-error" role="alert">
                {errorMessage}
              </p>
            ) : null}

            <div className="demo-access" aria-label="Demo credentials">
              <span className="micro-label">Demo access</span>
              <code>{DEMO_CREDENTIALS.id}</code>
              <code>{DEMO_CREDENTIALS.password}</code>
            </div>

            <button
              type="submit"
              className="primary-button login-submit"
              data-testid="login-submit"
            >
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
  const [selectedFileId, setSelectedFileId] = useState<string | null>(mockFiles[0]?.id ?? null)
  const [query, setQuery] = useState(defaultQuery)
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>('READY')
  const [sessionPhase, setSessionPhase] = useState<SessionPhase>('initial')
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [accessLevel, setAccessLevel] = useState<AccessLevel>(defaultAccessLevel)
  const [permissionLevel, setPermissionLevel] =
    useState<PermissionLevel>(defaultPermissionLevel)
  const [invitees, setInvitees] = useState<Invitee[]>(mockInvitees)
  const [inviteDraft, setInviteDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [activeNavId, setActiveNavId] = useState('new')
  const [selectedSpeakerIndex, setSelectedSpeakerIndex] = useState(0)
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null)
  const [streamedDebates, setStreamedDebates] = useState<Record<string, string>>({})
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamLabel, setStreamLabel] = useState('Awaiting debate phase')
  const [autoScroll, setAutoScroll] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('floor')
  const [pageMode, setPageMode] = useState<PageMode>('new')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loginId, setLoginId] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isSessionBooting, setIsSessionBooting] = useState(false)
  const [user, setUser] = useState<CurrentUser>(currentUser)
  const [sessionHistory, setSessionHistory] = useState<SessionLogEntry[]>([])
  const [actionMessage, setActionMessage] = useState(
    'Sign in to start a boardroom session.',
  )

  const timerRef = useRef<number | null>(null)
  const timeoutRefs = useRef<number[]>([])

  const selectedPersonas = useMemo(
    () => personas.filter((persona) => persona.isSelected),
    [personas],
  )

  const debateQueue = useMemo(
    () =>
      debateOrder
        .map((id) => selectedPersonas.find((persona) => persona.id === id))
        .filter((persona): persona is Persona => Boolean(persona)),
    [selectedPersonas],
  )

  const panelSpeaker = debateQueue[selectedSpeakerIndex] ?? debateQueue[0] ?? null
  const upcomingSpeaker = activeSpeakerId
    ? debateQueue[debateQueue.findIndex((persona) => persona.id === activeSpeakerId) + 1]
    : debateQueue[0]
  const activeDebateText = panelSpeaker ? streamedDebates[panelSpeaker.id] ?? '' : ''
  const orderedSelectedPersonas = initialResponseOrder
    .map((id) => selectedPersonas.find((persona) => persona.id === id))
    .filter((persona): persona is Persona => Boolean(persona))
  const respondedPersonas = selectedPersonas.filter(
    (persona) => !['Thinking', 'Waiting'].includes(persona.status),
  )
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
  const primaryFocus =
    currentCommander ??
    respondedPersonas[0] ??
    selectedPersonas[0] ??
    null
  const preferredCounterpart =
    (primaryFocus?.id !== 'gc'
      ? selectedPersonas.find((persona) => persona.id === 'gc')
      : selectedPersonas.find((persona) => persona.id === 'cfo')) ??
    respondedPersonas.find((persona) => persona.id !== primaryFocus?.id) ??
    selectedPersonas.find((persona) => persona.id !== primaryFocus?.id) ??
    null
  const remainingFloorPersonas = selectedPersonas.filter(
    (persona) => persona.id !== primaryFocus?.id && persona.id !== preferredCounterpart?.id,
  )

  const selectedCount = selectedPersonas.length
  const respondedCount = personas.filter((persona) =>
    ['Responded', 'Debating', 'Complete'].includes(persona.status),
  ).length
  const supportCount = respondedPersonas.filter((persona) => persona.leaning === 'For').length
  const conditionalCount = respondedPersonas.filter(
    (persona) => persona.leaning === 'Conditional',
  ).length
  const opposeCount = respondedPersonas.filter((persona) => persona.leaning === 'Against').length
  const formattedTimer = new Date(timerSeconds * 1000).toISOString().slice(14, 19)
  const decisionTemperature =
    sessionPhase === 'complete'
      ? 'Resolved'
      : sessionPhase === 'debate'
        ? 'Contested'
        : respondedCount > Math.max(2, Math.floor(selectedCount / 2))
          ? 'Building Consensus'
          : 'Forming Positions'
  const focusRelation = primaryFocus ? personaRelations[primaryFocus.id] : null
  const evidenceFiles = (focusRelation?.evidenceFileIds ?? [])
    .map((fileId) => files.find((file) => file.id === fileId))
    .filter((file): file is SessionFile => Boolean(file))
  const getEvidenceForPersona = (personaId: string) =>
    (personaRelations[personaId]?.evidenceFileIds ?? [])
      .map((fileId) => files.find((file) => file.id === fileId))
      .filter((file): file is SessionFile => Boolean(file))
  const commandHints = [
    { key: '1', label: 'Briefing' },
    { key: '2', label: 'Floor' },
    { key: '3', label: 'Record' },
    { key: '[ ]', label: 'Speaker' },
    { key: '/', label: 'Query' },
  ]
  const topbarTitles: Record<PageMode, { kicker: string; title: string }> = {
    new: { kicker: 'Executive Decision Room', title: 'AI Boardroom' },
    history: { kicker: 'Session Archive', title: 'Final Recommendation Record' },
    replays: { kicker: 'Replay Theatre', title: 'Debate Playback' },
    personas: { kicker: 'Board Design', title: 'Persona Library' },
    settings: { kicker: 'Workspace Controls', title: 'Session Settings' },
    profile: { kicker: 'Member Workspace', title: 'Your Boardroom Profile' },
  }
  const topbarMeta = topbarTitles[pageMode]

  useEffect(() => {
    document.documentElement.dataset.theme = 'light'
  }, [])

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current)
      }
      timeoutRefs.current.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    if (!activeSpeakerId) {
      return
    }

    const liveIndex = debateQueue.findIndex((persona) => persona.id === activeSpeakerId)
    if (liveIndex >= 0) {
      setSelectedSpeakerIndex(liveIndex)
    }
  }, [activeSpeakerId, debateQueue])

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent) {
      if (event.key === '1') {
        setViewMode('briefing')
      } else if (event.key === '2') {
        setViewMode('floor')
      } else if (event.key === '3') {
        setViewMode('record')
      } else if (event.key === '[') {
        setSelectedSpeakerIndex((current) => (current > 0 ? current - 1 : current))
      } else if (event.key === ']') {
        setSelectedSpeakerIndex((current) =>
          current < debateQueue.length - 1 ? current + 1 : current,
        )
      } else if (event.key === '/') {
        const textarea = document.querySelector('textarea')
        if (textarea instanceof HTMLTextAreaElement) {
          event.preventDefault()
          textarea.focus()
          textarea.select()
        }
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

  function prepareNewSession() {
    if (selectedCount === 0) {
      setActionMessage('Select at least one executive before starting the session.')
      return
    }

    clearLiveTimers()
    setIsSessionBooting(true)
    setPageMode('new')
    setViewMode('floor')
    setSessionStatus('READY')
    setSessionPhase('initial')
    setTimerSeconds(0)
    setSelectedSpeakerIndex(0)
    setActiveSpeakerId(null)
    setStreamedDebates({})
    setIsStreaming(false)
    setStreamLabel('Preparing session runtime')

    const selectedIds = new Set(selectedPersonas.map((persona) => persona.id))
    setPersonas(resetPersonas(selectedIds))
    setSessionHistory((current) => [
      {
        id: `${Date.now()}`,
        title: query.trim() || 'Untitled boardroom session',
        startedAt: new Date().toLocaleString(),
        participantCount: selectedCount,
      },
      ...current,
    ])
    setActionMessage('Getting the board ready…')

    queueTimeout(() => {
      setActionMessage('Reading the attached context…')
    }, 450)

    queueTimeout(() => {
      setActionMessage('The session is live. Each executive is preparing a position.')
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
          'The board has finished. Review the counsel, share the session, or run it again.',
        )
        return
      }

      const script = debateScripts[speakerId] ?? 'Final counsel recorded.'
      const words = script.split(' ')
      let tokenIndex = 0

      setActiveSpeakerId(speakerId)
      setSelectedSpeakerIndex(speakerIndex)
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
      setActionMessage('Select at least one executive before starting the session.')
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
    setActionMessage('Initial positions are arriving. The debate will begin automatically.')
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
    setPersonas((current) => current.map((persona) => ({ ...persona, isSelected: false })))
    setSelectedSpeakerIndex(0)
    setActionMessage('Board cleared. Select at least one executive before starting the session.')
  }

  function handleRemoveFile(fileId: string) {
    setFiles((current) => {
      const nextFiles = current.filter((file) => file.id !== fileId)
      setSelectedFileId(nextFiles[0]?.id ?? null)
      return nextFiles
    })
    setActionMessage('File removed from this session.')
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
    setActionMessage('New context was added and is ready to review.')
  }

  function openReportPage() {
    setActiveNavId('history')
    setPageMode('history')
    setViewMode('record')
    setActionMessage('The full session report is open with every agent response and the board verdict.')
  }

  function openProfilePage() {
    setActiveNavId('profile')
    setPageMode('profile')
    setActionMessage('Your profile is open with workspace activity and session preferences.')
  }

  function handleAbortOrRestart() {
    if (sessionStatus === 'LIVE') {
      clearLiveTimers()
      setIsSessionBooting(false)
      setSessionStatus('ABORTED')
      setIsStreaming(false)
      setActiveSpeakerId(null)
      setStreamLabel('Session paused locally')
      setActionMessage('Session stopped. Everything received so far is still visible.')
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
      setActionMessage('Review the question, choose the board, and press Submit.')
      return
    }

    setLoginError('Incorrect ID or password. Use the demo credentials shown on the card.')
  }

  function handleSidebarSelect(id: string) {
    setActiveNavId(id)

    if (id === 'history') {
      openReportPage()
      setIsFilesOpen(false)
      return
    }

    if (id === 'replays') {
      setPageMode('replays')
      setViewMode('record')
      setSelectedSpeakerIndex(0)
      setActionMessage('Replay mode resets the attention trail so you can step through the room again.')
      return
    }

    if (id === 'personas') {
      setPageMode('personas')
      setActionMessage('Persona library is open so you can curate the board composition before the next run.')
      return
    }

    if (id === 'settings') {
      setPageMode('settings')
      setActionMessage('Workspace settings are open with sharing, file access, and session behavior controls.')
      return
    }

    if (id === 'new') {
      setPageMode('new')
      setViewMode('floor')
      setActionMessage('Choose the board, refine the question, then start the session.')
    }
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
    <div className={`app-shell view-${viewMode}`}>
      <Sidebar
        navItems={sidebarNav}
        activeId={activeNavId}
        onSelect={handleSidebarSelect}
        onProfileClick={openProfilePage}
        isProfileActive={pageMode === 'profile'}
        user={user}
      />

      <main className={`workspace page-${pageMode}`} data-testid="boardroom-workspace">
        <header className="topbar">
          <div className="topbar-copy">
            <span className="hero-kicker">{topbarMeta.kicker}</span>
            <div className="session-line">
              <h1>{topbarMeta.title}</h1>
              <span
                aria-live="assertive"
                className={`live-chip ${
                  sessionStatus === 'ABORTED'
                    ? 'aborted'
                    : sessionStatus === 'COMPLETE'
                      ? 'complete'
                      : ''
                }`}
              >
                {sessionStatus}
              </span>
              <span className="timer">{formattedTimer}</span>
            </div>
            <p className="action-message" aria-live="polite">{actionMessage}</p>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="ghost-button autoscroll-button"
              onClick={() => setAutoScroll((current) => !current)}
            >
              <Settings2 size={16} />
              Auto-scroll {autoScroll ? 'On' : 'Off'}
            </button>
            <button
              type="button"
              className="ghost-button logout-button"
              onClick={() => {
                clearLiveTimers()
                setIsSessionBooting(false)
                setIsAuthenticated(false)
                setSessionStatus('READY')
                setActionMessage('Signed out. Sign in again to launch the boardroom.')
              }}
            >
              <LogOut size={16} />
              Log out
            </button>
            <button type="button" className="ghost-button session-control-button" onClick={handleAbortOrRestart}>
              {sessionStatus === 'LIVE' ? <PauseCircle size={16} /> : <CirclePlay size={16} />}
              {sessionStatus === 'LIVE' ? 'Abort Session' : isSessionBooting ? 'Preparing...' : 'Run Again'}
            </button>
            <button type="button" className="primary-button" onClick={() => setIsShareOpen(true)}>
              <Share2 size={16} />
              Share
            </button>
          </div>
        </header>

        {pageMode === 'new' ? (
          <>
            <section className="session-overview" aria-label="Board selection">
          <article className="overview-panel overview-panel--roster">
            <div className="overview-header">
              <div>
                <span className="panel-kicker">Session Roster</span>
                <h2>Choose your board</h2>
              </div>
              <strong>{selectedCount} / {personas.length}</strong>
            </div>

            <div className="agent-roster">
              {selectedPersonas.map((persona) => {
                const isCommander = currentCommander?.id === persona.id
                return (
                  <button
                    key={persona.id}
                    type="button"
                    className={`agent-chip${isCommander ? ' active' : ''}`}
                    style={{ '--persona-accent': persona.color } as CSSProperties}
                    onClick={() =>
                      setSelectedSpeakerIndex(
                        Math.max(
                          debateQueue.findIndex((entry) => entry.id === persona.id),
                          0,
                        ),
                      )
                    }
                  >
                    <span className="agent-chip__avatar">
                      <PersonaAvatar persona={persona} />
                    </span>
                    <span className="agent-chip__meta">
                      <strong>{persona.shortRole}</strong>
                      <small>{persona.status}</small>
                    </span>
                  </button>
                )
              })}
            </div>
          </article>

          {currentCommander ? (
            <article
              className="overview-panel overview-panel--commander"
              style={{ '--persona-accent': currentCommander.color } as CSSProperties}
            >
              <span className="panel-kicker">Current Command</span>
              <div className="commander-card">
                <div className="commander-identity">
                  <span className="commander-avatar">
                    <PersonaAvatar persona={currentCommander} />
                  </span>
                  <div>
                    <h2>{currentCommander.role}</h2>
                    <p>{currentCommander.expertise}</p>
                  </div>
                </div>
                <div className="commander-stats">
                  <div>
                    <span className="micro-label">State</span>
                    <strong>{currentCommander.status}</strong>
                  </div>
                  <div>
                    <span className="micro-label">Command Track</span>
                    <strong>{currentCommander.debateStatus ?? 'Awaiting turn'}</strong>
                  </div>
                  <div>
                    <span className="micro-label">Evidence</span>
                    <strong>{focusRelation?.evidenceFileIds?.length ?? 0} files in scope</strong>
                  </div>
                </div>
              </div>
            </article>
          ) : null}
            </section>

            <section className="phase-header" aria-label="Session progress">
          <div className={`phase-block ${sessionPhase === 'initial' ? 'active' : ''}`}>
            <span className="panel-kicker">Phase 1 of 2</span>
            <h2>Initial Positions</h2>
            <p>Independent executive positions</p>
            <strong className="phase-emphasis">{selectedCount} active voices</strong>
          </div>
          <div
            className={`phase-block ${
              sessionPhase === 'debate' || sessionPhase === 'complete' ? 'active' : ''
            }`}
          >
            <span className="panel-kicker">Phase 2</span>
            <h2>Debate</h2>
            <p>Challenges and final counsel</p>
            <strong className="phase-emphasis">
              {upcomingSpeaker ? `${upcomingSpeaker.shortRole} queued next` : 'Final counsel archived'}
            </strong>
          </div>
            </section>

            <section className="briefing-grid">
          <article className="briefing-card briefing-card--hero">
            <span className="panel-kicker">Decision Frame</span>
            <h2>{query}</h2>
            <p>Board-level acquisition review with staged positions, live rebuttals, and persistent evidence.</p>
          </article>
          <article className="briefing-card">
            <span className="panel-kicker">Decision Temperature</span>
            <strong>{decisionTemperature}</strong>
            <p>{sessionPhase === 'debate' ? 'Convictions are actively being tested.' : 'The room is still forming its first positions.'}</p>
          </article>
          <article className="briefing-card">
            <span className="panel-kicker">Record State</span>
            <strong>{sessionStatus}</strong>
            <p>
              {respondedCount} of {selectedCount} voices logged. Files remain attached to the
              briefing context.
            </p>
          </article>
            </section>

            <section className="control-strip">
          <div className="mode-switch" role="tablist" aria-label="Workspace focus">
            {(['briefing', 'floor', 'record'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`mode-pill${viewMode === mode ? ' active' : ''}`}
                onClick={() => setViewMode(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
          <div className="command-palette" aria-label="Keyboard hints">
            {commandHints.map((hint) => (
              <span key={hint.key} className="command-chip">
                <strong>{hint.key}</strong>
                {hint.label}
              </span>
            ))}
          </div>
            </section>

            <section className="composer-layout">
          <div className="composer-card">
            <span className="micro-label">Your Query</span>
            <textarea
              aria-label="Boardroom query"
              data-testid="boardroom-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onInput={(event) => {
                event.currentTarget.style.height = 'auto'
                event.currentTarget.style.height = `${event.currentTarget.scrollHeight}px`
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && sessionStatus !== 'LIVE') {
                  event.preventDefault()
                  prepareNewSession()
                }
              }}
              placeholder="Ask the board…"
              rows={3}
            />

            <div className="composer-footer">
              <div className="pill-row">
                {files.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    className={`file-pill${selectedFileId === file.id ? ' active' : ''}`}
                    onClick={() => {
                      setSelectedFileId(file.id)
                      setIsFilesOpen(true)
                    }}
                  >
                    <Files size={14} />
                    {file.name}
                  </button>
                ))}
                <button type="button" className="ghost-button compact" onClick={handleAddContext}>
                  <Plus size={14} />
                  Add Context
                </button>
                <button
                  type="button"
                  className="ghost-button compact"
                  onClick={() => setIsFilesOpen(true)}
                >
                  <Files size={14} />
                  View Files
                </button>
              </div>

              <div className="composer-actions">
                <button
                  type="button"
                  className="ghost-button square"
                  onClick={() => {
                    setAutoScroll((current) => !current)
                    setActionMessage(
                      `Live session preferences updated. Auto-scroll ${
                        !autoScroll ? 'enabled' : 'disabled'
                      }.`,
                    )
                  }}
                >
                  <Settings2 size={16} />
                </button>
                <button
                  type="button"
                  className={`primary-button${sessionStatus === 'LIVE' ? ' danger-button' : ''}`}
                  onClick={sessionStatus === 'LIVE' ? handleAbortOrRestart : prepareNewSession}
                  disabled={isSessionBooting}
                  data-testid="session-submit"
                >
                  {sessionStatus === 'LIVE' ? <PauseCircle size={15} /> : <Send size={15} />}
                  {sessionStatus === 'LIVE' ? 'Abort Session' : isSessionBooting ? 'Preparing' : 'Submit'}
                </button>
              </div>
            </div>
          </div>

          <aside className="selection-card">
            <div className="selection-top">
              <div>
                <span className="micro-label">Selected Personas</span>
                <strong>
                  {selectedCount} / {personas.length}
                </strong>
              </div>
              <button
                type="button"
                className="ghost-button compact"
                onClick={() => setIsPersonaManagerOpen(true)}
              >
                Manage
                <ChevronDown size={14} />
              </button>
            </div>

            <div className="selected-avatar-row">
              {selectedPersonas.map((persona) => {
                return (
                  <button
                    key={persona.id}
                    type="button"
                    className={`selected-avatar${
                      activeSpeakerId === persona.id || panelSpeaker?.id === persona.id ? ' active' : ''
                    }`}
                    style={{ '--persona-accent': persona.color } as CSSProperties}
                    onClick={() =>
                      setSelectedSpeakerIndex(
                        Math.max(
                          debateQueue.findIndex((entry) => entry.id === persona.id),
                          0,
                        ),
                      )
                    }
                  >
                    <PersonaAvatar persona={persona} />
                  </button>
                )
              })}
            </div>
          </aside>
            </section>

            <section className="content-grid">
          <div className="decision-floor">
            <div className="floor-header">
              <div>
                <span className="panel-kicker">The Floor</span>
                <h2>Board responses</h2>
              </div>
              <p>Independent positions, followed by debate.</p>
            </div>

            {selectedCount === 0 ? (
              <div className="board-empty" role="status">
                <span className="panel-kicker">Board empty</span>
                <h3>Choose at least one executive</h3>
                <p>Your selected board will appear here.</p>
                <button
                  type="button"
                  className="primary-button compact"
                  onClick={() => setIsPersonaManagerOpen(true)}
                >
                  Choose executives
                </button>
              </div>
            ) : null}

            {primaryFocus && focusRelation ? (
              <article className="insight-bar">
                <div>
                  <span className="panel-kicker">Attention Model</span>
                  <strong>{primaryFocus.shortRole} is currently shaping the room.</strong>
                </div>
                <div className="insight-tags">
                  <span className="insight-tag">
                    Confidence {focusRelation.confidence}
                  </span>
                  {(focusRelation.backs ?? []).map((role) => (
                    <span key={`backs-${role}`} className="insight-tag">
                      Backs {role.toUpperCase()}
                    </span>
                  ))}
                  {(focusRelation.challenges ?? []).map((role) => (
                    <span key={`challenges-${role}`} className="insight-tag muted">
                      Challenges {role.toUpperCase()}
                    </span>
                  ))}
                </div>
              </article>
            ) : null}

            <div className="featured-floor">
              {primaryFocus ? (
                <div className="featured-card-wrap">
                  <span className="featured-label">Lead Voice</span>
                  <PersonaCard
                    persona={primaryFocus}
                    debateText={streamedDebates[primaryFocus.id]}
                    isDebating={isStreaming && activeSpeakerId === primaryFocus.id}
                    onRetry={handleRetry}
                  />
                </div>
              ) : null}
              {preferredCounterpart ? (
                <div className="featured-card-wrap">
                  <span className="featured-label">Counterweight</span>
                  <PersonaCard
                    persona={preferredCounterpart}
                    debateText={streamedDebates[preferredCounterpart.id]}
                    isDebating={isStreaming && activeSpeakerId === preferredCounterpart.id}
                    onRetry={handleRetry}
                  />
                </div>
              ) : null}
            </div>

            <div className="persona-grid persona-grid--secondary">
              {remainingFloorPersonas.map((persona) => (
                <PersonaCard
                  key={persona.id}
                  persona={persona}
                  debateText={streamedDebates[persona.id]}
                  isDebating={isStreaming && activeSpeakerId === persona.id}
                  onRetry={handleRetry}
                />
              ))}
            </div>
          </div>

          <div className="record-rail">
            <article className="rail-card rail-card--summary">
              <span className="panel-kicker">The Record</span>
              <h3>Session recommendation track</h3>
              <ul className="rail-points">
                <li>CFO opens the financial challenge.</li>
                <li>GC follows with legal conditions and diligence guardrails.</li>
                <li>Every subsequent persona enters the queue with preserved context.</li>
              </ul>
            </article>

            {primaryFocus ? (
              <article className="rail-card rail-card--evidence">
                <span className="panel-kicker">Evidence Trace</span>
                <h3>{primaryFocus.shortRole} is citing these inputs</h3>
                <div className="evidence-list">
                  {evidenceFiles.map((file) => (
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
              </article>
            ) : null}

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
          </div>
            </section>

            <section className="status-strip">
          <div>
            <span className="micro-label">Streaming Status</span>
            <strong>{sessionStatus === 'LIVE' ? 'Connected' : sessionStatus}</strong>
            <p>
              {sessionPhase === 'debate'
                ? 'Debate tokens are rendering live'
                : 'Initial positions are being staged locally'}
            </p>
          </div>
          <div>
            <span className="micro-label">Responses</span>
            <strong>
              {respondedCount} / {selectedCount} completed
            </strong>
            <p>Independent persona updates preserved</p>
          </div>
          <div>
            <span className="micro-label">Debate Queue</span>
            <strong>
              {upcomingSpeaker
                ? `${upcomingSpeaker.shortRole} is next`
                : sessionPhase === 'complete'
                  ? 'All speakers logged'
                  : 'Preparing first speaker'}
            </strong>
            <p>CFO opens the floor, then GC follows.</p>
          </div>
          <div>
            <span className="micro-label">Auto-scroll</span>
            <strong>{autoScroll ? 'On' : 'Off'}</strong>
            <p>Reduced motion respected</p>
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
              setPageMode('new')
              setActiveNavId('new')
              setViewMode('floor')
              setActionMessage('Returned to the live workspace.')
            }}
          />
        ) : pageMode === 'profile' ? (
          <UserPage
            user={user}
            sessionTitle={query}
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
            onToggleAutoScroll={() => setAutoScroll((current) => !current)}
            onAccessLevelChange={setAccessLevel}
            onPermissionChange={setPermissionLevel}
            onOpenSession={() => handleSidebarSelect('new')}
            onOpenReport={openReportPage}
          />
        ) : pageMode === 'replays' ? (
          <section className="page-shell">
            <div className="page-grid page-grid--replays">
              <article className="page-card page-card--hero">
                <span className="panel-kicker">Replay Summary</span>
                <h2>Step through the room in speaking order</h2>
                <p>
                  CFO opens the debate, GC follows second, and every subsequent rebuttal remains
                  preserved as a navigable record.
                </p>
              </article>

              <article className="page-card">
                <span className="panel-kicker">Queue Health</span>
                <div className="page-metrics">
                  <div>
                    <small>Current focus</small>
                    <strong>{panelSpeaker?.shortRole ?? 'None'}</strong>
                  </div>
                  <div>
                    <small>Queued voices</small>
                    <strong>{debateQueue.length}</strong>
                  </div>
                  <div>
                    <small>Live stream</small>
                    <strong>{isStreaming ? 'Running' : 'Paused'}</strong>
                  </div>
                </div>
              </article>
            </div>

            <div className="page-grid page-grid--split">
              <article className="page-card">
                <div className="page-section-header">
                  <div>
                    <span className="panel-kicker">Speaker Timeline</span>
                    <h3>Rebuttal order</h3>
                  </div>
                </div>

                <div className="stack-list">
                  {debateQueue.map((persona, index) => {
                    const isActive = panelSpeaker?.id === persona.id
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        className={`stack-row${isActive ? ' active' : ''}`}
                        onClick={() => setSelectedSpeakerIndex(index)}
                      >
                        <div className="stack-row__meta">
                          <span className="stack-avatar">
                            <PersonaAvatar persona={persona} />
                          </span>
                          <div>
                            <strong>{persona.role}</strong>
                            <p>{persona.debateStatus ?? persona.status}</p>
                          </div>
                        </div>
                        <span className="status-tag">#{index + 1}</span>
                      </button>
                    )
                  })}
                </div>
              </article>

              <div className="record-rail">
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

                <article className="page-card">
                  <div className="page-section-header">
                    <div>
                      <span className="panel-kicker">Speaker Position</span>
                      <h3>{panelSpeaker?.role ?? 'No speaker selected'}</h3>
                    </div>
                    <span className="status-pill">
                      {panelSpeaker?.status ?? 'Waiting'}
                    </span>
                  </div>
                  <p className="page-copy">
                    {panelSpeaker?.take ?? 'Choose a speaker to inspect the preserved position.'}
                  </p>
                </article>
              </div>
            </div>
          </section>
        ) : pageMode === 'personas' ? (
          <section className="page-shell">
            <div className="page-grid page-grid--personas">
              <article className="page-card page-card--hero">
                <span className="panel-kicker">Board Composition</span>
                <h2>Shape the room before the next live run</h2>
                <p>
                  Select which agents participate, inspect their expertise, and tune the board for
                  the next recommendation cycle.
                </p>
              </article>

              <article className="page-card">
                <span className="panel-kicker">Selection Summary</span>
                <div className="page-metrics">
                  <div>
                    <small>Selected</small>
                    <strong>{selectedCount}</strong>
                  </div>
                  <div>
                    <small>Available</small>
                    <strong>{personas.length}</strong>
                  </div>
                  <div>
                    <small>Next speaker</small>
                    <strong>{debateQueue[0]?.shortRole ?? 'None'}</strong>
                  </div>
                </div>
                <div className="page-actions">
                  <button type="button" className="ghost-button" onClick={handleSelectAll}>
                    Select All
                  </button>
                  <button type="button" className="ghost-button" onClick={handleClearSelection}>
                    Keep One
                  </button>
                  <button type="button" className="primary-button" onClick={() => handleSidebarSelect('new')}>
                    Run Session
                  </button>
                </div>
              </article>
            </div>

            <div className="persona-library">
              {personas.map((persona) => {
                return (
                  <article
                    key={persona.id}
                    className={`persona-library-card${persona.isSelected ? ' active' : ''}`}
                    style={{ '--persona-accent': persona.color } as CSSProperties}
                  >
                    <div className="persona-library-card__top">
                      <div className="persona-library-card__identity">
                        <span className="persona-library-card__avatar">
                          <PersonaAvatar persona={persona} />
                        </span>
                        <div>
                          <h3>{persona.role}</h3>
                          <p>{persona.expertise}</p>
                        </div>
                      </div>
                      <span className={`status-pill status-${persona.status.toLowerCase()}`}>
                        {persona.isSelected ? 'Selected' : 'Idle'}
                      </span>
                    </div>
                    <p className="page-copy">{persona.take}</p>
                    <div className="page-actions">
                      <button
                        type="button"
                        className={persona.isSelected ? 'primary-button compact' : 'ghost-button compact'}
                        onClick={() => togglePersona(persona.id)}
                      >
                        {persona.isSelected ? 'Included' : 'Add Persona'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ) : (
          <section className="page-shell">
            <div className="page-grid page-grid--settings">
              <article className="page-card page-card--hero">
                <span className="panel-kicker">Workspace Behavior</span>
                <h2>Control the local demo environment</h2>
                <p>
                  Adjust how the mock session behaves, open the sharing flow, and review attached
                  evidence without leaving the control surface.
                </p>
              </article>

              <article className="page-card">
                <span className="panel-kicker">Live Controls</span>
                <div className="settings-list">
                  <button
                    type="button"
                    className="stack-row"
                    onClick={() => {
                      setAutoScroll((current) => !current)
                      setActionMessage(`Auto-scroll turned ${!autoScroll ? 'on' : 'off'} for the current session.`)
                    }}
                  >
                    <div className="stack-row__meta">
                      <div>
                        <strong>Auto-scroll</strong>
                        <p>Keep the debate panel pinned to the live stream.</p>
                      </div>
                    </div>
                    <span className="status-tag">{autoScroll ? 'On' : 'Off'}</span>
                  </button>
                  <button type="button" className="stack-row" onClick={() => setIsShareOpen(true)}>
                    <div className="stack-row__meta">
                      <div>
                        <strong>Share session</strong>
                        <p>Open invite, access, and link controls.</p>
                      </div>
                    </div>
                    <span className="status-tag">Open</span>
                  </button>
                  <button type="button" className="stack-row" onClick={() => setIsFilesOpen(true)}>
                    <div className="stack-row__meta">
                      <div>
                        <strong>View source files</strong>
                        <p>Inspect every file attached to the current boardroom run.</p>
                      </div>
                    </div>
                    <span className="status-tag">{files.length} files</span>
                  </button>
                </div>
              </article>
            </div>

            <div className="page-grid page-grid--split">
              <article className="page-card">
                <div className="page-section-header">
                  <div>
                    <span className="panel-kicker">Access Defaults</span>
                    <h3>Sharing and permissions</h3>
                  </div>
                </div>
                <div className="page-metrics">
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
                </div>
              </article>

              <article className="page-card">
                <div className="page-section-header">
                  <div>
                    <span className="panel-kicker">Session Utilities</span>
                    <h3>Quick actions</h3>
                  </div>
                </div>
                <div className="page-actions">
                  <button type="button" className="ghost-button" onClick={handleAbortOrRestart}>
                    {sessionStatus === 'LIVE' ? 'Abort Session' : 'Run Again'}
                  </button>
                  <button type="button" className="ghost-button" onClick={handleAddContext}>
                    Add Context
                  </button>
                  <button type="button" className="primary-button" onClick={handleCopyLink}>
                    Copy Link
                  </button>
                </div>
              </article>
            </div>
          </section>
        )}
      </main>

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
