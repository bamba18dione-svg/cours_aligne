import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Hand,
  Heart,
  HelpCircle,
  Lock,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Turtle,
  Users,
  Video,
  VideoOff,
  XCircle,
} from 'lucide-react'
import { http } from '../api/http'
import { LiveKitStage } from '../components/LiveKitStage'

const ACCESS_LABELS = {
  enrolled_only: { label: 'Inscrits uniquement', icon: Lock },
  public_direct: { label: 'Entrée libre', icon: Globe },
  public_waiting_room: { label: 'Salle d’attente', icon: ShieldCheck },
}

const PEDAGOGICAL_REACTIONS = [
  {
    type: 'heart',
    label: 'Cœur',
    emoji: '❤️',
    icon: Heart,
    color: 'text-rose-400',
    bubbleCls: 'from-rose-500/95 to-pink-600/95 shadow-rose-500/40 ring-rose-300/50',
  },
  {
    type: 'applause',
    label: 'Bravo',
    emoji: '👏',
    icon: Sparkles,
    color: 'text-amber-400',
    bubbleCls: 'from-amber-400/95 to-orange-500/95 shadow-amber-500/40 ring-amber-200/50',
  },
  {
    type: 'understood',
    label: 'Compris',
    emoji: '👍',
    icon: ThumbsUp,
    color: 'text-emerald-400',
    bubbleCls: 'from-emerald-500/95 to-teal-600/95 shadow-emerald-500/40 ring-emerald-300/50',
  },
  {
    type: 'question',
    label: 'Question',
    emoji: '❓',
    icon: HelpCircle,
    color: 'text-sky-400',
    bubbleCls: 'from-sky-500/95 to-indigo-600/95 shadow-sky-500/40 ring-sky-300/50',
  },
  {
    type: 'slow_down',
    label: 'Moins vite',
    emoji: '🐢',
    icon: Turtle,
    color: 'text-violet-400',
    bubbleCls: 'from-violet-500/95 to-purple-600/95 shadow-violet-500/40 ring-violet-300/50',
  },
]

const REACTION_MAP = Object.fromEntries(PEDAGOGICAL_REACTIONS.map((item) => [item.type, item]))

export function LiveRoomPage() {
  const { publicToken } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const previewVideoRef = useRef(null)

  const currentUser = (() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })()

  const [live, setLive] = useState(null)
  const [access, setAccess] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Copie du lien & cycle de vie
  const [copied, setCopied] = useState(false)
  const [ending, setEnding] = useState(false)
  const [startingHost, setStartingHost] = useState(false)

  // Priorité 2 : Écran "Avant d'entrer" (Green Room)
  const [hasEnteredRoom, setHasEnteredRoom] = useState(false)
  const [preJoinMic, setPreJoinMic] = useState(false)
  const [preJoinCam, setPreJoinCam] = useState(false)
  const [videoSession, setVideoSession] = useState(null)
  const [enteringRoom, setEnteringRoom] = useState(false)

  // Priorité 1 & Mode 2/3 : Invité (Nom + Email pour entrée libre ou salle d'attente)
  const [guestName, setGuestName] = useState(currentUser?.name || '')
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || '')
  const [requestToken, setRequestToken] = useState(
    () => sessionStorage.getItem(`live_req_${publicToken}`) || '',
  )
  const [requestStatus, setRequestStatus] = useState('')
  const [requesting, setRequesting] = useState(false)
  const [requestError, setRequestError] = useState('')

  // Salle d'attente côté prof
  const [joinRequests, setJoinRequests] = useState([])

  // Chat, Réactions pédagogiques & Main levée
  const [activeTab, setActiveTab] = useState('chat') // 'chat' | 'hands' | 'waiting'
  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [sendingMsg, setSendingMsg] = useState(false)
  const [reactionCounts, setReactionCounts] = useState({
    heart: 0,
    applause: 0,
    understood: 0,
    question: 0,
    slow_down: 0,
  })
  const [raisedHands, setRaisedHands] = useState([])
  const [handRaised, setHandRaised] = useState(false)

  // Réactions flottantes animées façon TikTok Live par-dessus l'écran vidéo
  const [floatingItems, setFloatingItems] = useState([])
  const [poppingType, setPoppingType] = useState('')
  const seenReactionIdsRef = useRef(new Set())
  const seenHandIdsRef = useRef(new Set())
  const eventsBootstrappedRef = useRef(false)
  const floatCounterRef = useRef(0)

  const spawnFloatingReaction = (type, senderName, isHand = false) => {
    floatCounterRef.current += 1
    const uid = `float-${floatCounterRef.current}`
    const rightOffset = isHand ? 24 : 18 + Math.floor(Math.random() * 110)
    const driftX = (Math.random() > 0.5 ? 1 : -1) * (12 + Math.floor(Math.random() * 28))
    const durationSec = (2.1 + Math.random() * 0.7).toFixed(2)

    const item = {
      uid,
      type,
      senderName: senderName || '',
      isHand,
      rightOffset,
      driftX,
      durationSec,
    }

    setFloatingItems((prev) => [...prev.slice(-24), item])
    window.setTimeout(() => {
      setFloatingItems((prev) => prev.filter((entry) => entry.uid !== uid))
    }, 3000)
  }

  // 1. Charger les infos du live et vérifier les droits d'accès (3 modes)
  useEffect(() => {
    let cancelled = false

    const fetchLive = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await http.get(`/lives/public/${publicToken}`)
        if (cancelled) return
        setLive(response.data.data.live)
        setAccess(response.data.data.access)
      } catch (err) {
        if (cancelled) return
        setError(err.response?.data?.error?.message || 'Lien de live introuvable.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchLive()
    return () => {
      cancelled = true
    }
  }, [publicToken])

  // Prévisualisation caméra locale dans le Green Room (Priorité 2)
  useEffect(() => {
    if (hasEnteredRoom || !preJoinCam) return
    let activeStream = null
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((stream) => {
        activeStream = stream
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = stream
        }
      })
      .catch(() => {
        setPreJoinCam(false)
      })

    return () => {
      activeStream?.getTracks().forEach((t) => t.stop())
    }
  }, [preJoinCam, hasEnteredRoom])

  // 2. Côté INVITÉ : vérifier toutes les 3s si la demande (ou admission) est approuvée
  useEffect(() => {
    if (!requestToken || access?.can_join || live?.status !== 'live') return

    let cancelled = false

    const checkStatus = async () => {
      try {
        const response = await http.get(
          `/lives/public/${publicToken}/request-status/${requestToken}`,
        )
        if (cancelled) return
        const data = response.data.data
        setRequestStatus(data.status)

        if (data.can_join && data.live) {
          setLive(data.live)
          setAccess((prev) => ({
            ...prev,
            can_join: true,
            waiting_room_required: false,
            guest_registration_required: false,
            reason: 'APPROVED',
          }))
        } else if (data.status === 'ended') {
          setLive((prev) => (prev ? { ...prev, status: 'ended' } : prev))
        }
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem(`live_req_${publicToken}`)
          setRequestToken('')
        }
      }
    }

    checkStatus()
    const timer = setInterval(checkStatus, 3000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [publicToken, requestToken, access?.can_join, live?.status])

  // 3. Côté PROF : récupérer toutes les 3s les demandes de la salle d'attente
  useEffect(() => {
    if (
      !access?.is_host ||
      !live?.id ||
      live.access_type !== 'public_waiting_room' ||
      live.status !== 'live'
    ) {
      return
    }

    let cancelled = false

    const fetchRequests = async () => {
      try {
        const response = await http.get(`/lives/${live.id}/requests`)
        if (!cancelled) setJoinRequests(response.data.data || [])
      } catch {
        // Ignore erreurs ponctuelles
      }
    }

    fetchRequests()
    const timer = setInterval(fetchRequests, 3000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [access?.is_host, live?.id, live?.access_type, live?.status])

  // 4. Polling unifié des événements de la salle (Chat + Réactions + Mains levées)
  useEffect(() => {
    if (!hasEnteredRoom || !access?.can_join || live?.status !== 'live') return

    let cancelled = false
    eventsBootstrappedRef.current = false
    seenReactionIdsRef.current = new Set()
    seenHandIdsRef.current = new Set()

    const fetchEvents = async () => {
      try {
        const response = await http.get(`/lives/public/${publicToken}/events`, {
          params: requestToken ? { request_token: requestToken } : {},
        })
        if (cancelled) return
        const data = response.data.data
        setMessages(data.messages || [])
        setReactionCounts(data.reaction_counts || {})
        const incomingHands = data.raised_hands || []
        const incomingReactions = data.recent_reactions || []
        setRaisedHands(incomingHands)

        if (!eventsBootstrappedRef.current) {
          // Premier chargement : mémorise les anciens IDs sans faire exploser l'historique à l'écran
          incomingReactions.forEach((r) => seenReactionIdsRef.current.add(r.id))
          incomingHands.forEach((h) => seenHandIdsRef.current.add(h.id))
          eventsBootstrappedRef.current = true
        } else {
          // Nouvelles réactions envoyées par les autres participants -> animation TikTok sur l'écran !
          const freshReactions = incomingReactions
            .filter((r) => !seenReactionIdsRef.current.has(r.id))
            .reverse()
          freshReactions.forEach((r, idx) => {
            seenReactionIdsRef.current.add(r.id)
            window.setTimeout(() => {
              if (!cancelled) spawnFloatingReaction(r.type, r.sender_name, false)
            }, idx * 140)
          })

          // Nouvelles mains levées -> bulle flottante visible par le formateur et la salle
          const freshHands = incomingHands.filter((h) => !seenHandIdsRef.current.has(h.id))
          freshHands.forEach((h) => {
            seenHandIdsRef.current.add(h.id)
            spawnFloatingReaction('hand', h.participant_name, true)
          })
          // Nettoie les mains baissées pour ré-animer si la personne relève la main plus tard
          const currentHandIds = new Set(incomingHands.map((h) => h.id))
          seenHandIdsRef.current.forEach((id) => {
            if (!currentHandIds.has(id)) seenHandIdsRef.current.delete(id)
          })
        }

        if (data.status && data.status !== 'live') {
          setLive((prev) => (prev ? { ...prev, status: data.status } : prev))
        }
      } catch {
        // Ignore erreurs ponctuelles
      }
    }

    fetchEvents()
    const timer = setInterval(fetchEvents, 2000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [hasEnteredRoom, access?.can_join, live?.status, publicToken, requestToken])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore
    }
  }

  const handleEnterClass = async () => {
    setEnteringRoom(true)
    try {
      const response = await http.post(`/lives/public/${publicToken}/token`, {
        ...(requestToken ? { request_token: requestToken } : {}),
      })
      setVideoSession(response.data.data)
      setHasEnteredRoom(true)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Impossible d’ouvrir la salle vidéo.')
    } finally {
      setEnteringRoom(false)
    }
  }

  const handleRequestJoin = async (e) => {
    e.preventDefault()
    setRequestError('')
    setRequesting(true)

    try {
      const response = await http.post(`/lives/public/${publicToken}/request-join`, {
        guest_name: guestName,
        ...(guestEmail.trim() ? { guest_email: guestEmail.trim() } : {}),
      })
      const data = response.data.data
      sessionStorage.setItem(`live_req_${publicToken}`, data.request_token)
      setRequestToken(data.request_token)

      if (data.can_join && data.live) {
        setLive(data.live)
        setAccess((prev) => ({
          ...prev,
          can_join: true,
          guest_registration_required: false,
          waiting_room_required: false,
          reason: 'PUBLIC_DIRECT',
        }))
      } else {
        setRequestStatus('pending')
      }
    } catch (err) {
      setRequestError(
        err.response?.data?.error?.message || 'Impossible d’envoyer votre demande.',
      )
    } finally {
      setRequesting(false)
    }
  }

  const handleReviewRequest = async (requestId, decision) => {
    try {
      const response = await http.patch(`/lives/${live.id}/requests/${requestId}`, {
        decision,
      })
      const updated = response.data.data
      setJoinRequests((prev) =>
        prev.map((item) => (item.id === requestId ? updated : item)),
      )
    } catch {
      // Ignore
    }
  }

  const handleStartScheduledByHost = async () => {
    if (!live?.id) return
    setStartingHost(true)
    try {
      const res = await http.post(`/lives/${live.id}/start`)
      setLive(res.data.data)
      setAccess((prev) => ({ ...prev, can_join: true, reason: 'HOST' }))
    } finally {
      setStartingHost(false)
    }
  }

  const handleLeaveClass = () => {
    setHasEnteredRoom(false)
    setVideoSession(null)
    navigate(live?.course_id ? `/courses/${live.course_id}` : '/')
  }

  const handleEndLive = async () => {
    if (!live?.id) return
    setEnding(true)
    try {
      const response = await http.post(`/lives/${live.id}/end`)
      setLive(response.data.data)
      setAccess((prev) => ({ ...prev, can_join: false, reason: 'LIVE_ENDED' }))
      setHasEnteredRoom(false)
      setVideoSession(null)
    } finally {
      setEnding(false)
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim()) return
    setSendingMsg(true)
    try {
      const response = await http.post(`/lives/public/${publicToken}/messages`, {
        content: messageInput.trim(),
        ...(requestToken ? { request_token: requestToken } : {}),
        ...(guestName ? { sender_name: guestName } : {}),
      })
      setMessages((prev) => [...prev, response.data.data])
      setMessageInput('')
    } finally {
      setSendingMsg(false)
    }
  }

  const handleSendReaction = async (type) => {
    const displayName = currentUser?.name || guestName || 'Vous'
    // Effet immédiat façon TikTok Live (bulle flottante + ressort sur le bouton)
    spawnFloatingReaction(type, displayName, false)
    setPoppingType(type)
    window.setTimeout(() => {
      setPoppingType((prev) => (prev === type ? '' : prev))
    }, 260)

    setReactionCounts((prev) => ({ ...prev, [type]: (prev[type] || 0) + 1 }))
    try {
      const response = await http.post(`/lives/public/${publicToken}/reactions`, {
        type,
        ...(requestToken ? { request_token: requestToken } : {}),
        ...(guestName ? { sender_name: guestName } : {}),
      })
      const createdId = response.data?.data?.id
      if (createdId) {
        seenReactionIdsRef.current.add(createdId)
      }
    } catch {
      // Ignore
    }
  }

  const handleToggleHand = async () => {
    const next = !handRaised
    setHandRaised(next)
    if (next) {
      spawnFloatingReaction('hand', currentUser?.name || guestName || 'Vous', true)
    }
    try {
      const response = await http.post(`/lives/public/${publicToken}/hand`, {
        is_raised: next,
        ...(requestToken ? { request_token: requestToken } : {}),
        ...(guestName ? { participant_name: guestName } : {}),
      })
      const handId = response.data?.data?.id
      if (handId && next) {
        seenHandIdsRef.current.add(handId)
      }
    } catch {
      setHandRaised(!next)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm font-semibold text-slate-300">
        Connexion à la salle live...
      </div>
    )
  }

  if (error || !live) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-white">
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-200">
          {error || 'Live introuvable.'}
        </p>
        <Link to="/" className="text-xs font-bold text-indigo-400 hover:underline">
          ← Retour au catalogue
        </Link>
      </div>
    )
  }

  const modeMeta = ACCESS_LABELS[live.access_type] || ACCESS_LABELS.enrolled_only
  const ModeIcon = modeMeta.icon
  const pendingRequests = joinRequests.filter((r) => r.status === 'pending')
  const approvedRequests = joinRequests.filter((r) => r.status === 'approved')
  const showWaitingTab =
    access?.is_host && live.access_type === 'public_waiting_room' && live.status === 'live'

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white">
      {/* BARRE DU HAUT */}
      <header className="border-b border-white/10 bg-slate-900/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to={live.course_id ? `/courses/${live.course_id}` : '/'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              <ArrowLeft className="size-3.5" />
              Retour
            </Link>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                {live.status === 'live' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    <Radio className="size-3 animate-pulse" />
                    En direct
                  </span>
                ) : live.status === 'scheduled' ? (
                  <span className="rounded-full bg-indigo-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-200">
                    Programmée
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-700 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                    Terminé
                  </span>
                )}

                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                  <ModeIcon className="size-3" />
                  {modeMeta.label}
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  <Users className="size-3" />
                  {live.reserved_count ?? 0}/{live.capacity ?? 30} places
                </span>
              </div>
              <h1 className="mt-1 text-sm font-extrabold text-white sm:text-base">{live.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {live.status === 'live' && (
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                <span>{copied ? 'Lien copié !' : 'Copier le lien'}</span>
              </button>
            )}

            {/* Double bouton : Quitter vs Terminer le live (Priorité 2) */}
            {hasEnteredRoom && (
              <button
                type="button"
                onClick={handleLeaveClass}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
              >
                <LogOut className="size-3.5" />
                <span>Quitter</span>
              </button>
            )}

            {access?.is_host && live.status === 'live' && (
              <button
                type="button"
                disabled={ending}
                onClick={handleEndLive}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                <PhoneOff className="size-3.5" />
                <span>{ending ? 'Arrêt...' : 'Terminer le live'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col p-4 sm:p-6">
        {/* CAS 1A : AUTORISÉ MAIS PAS ENCORE ENTRÉ -> ÉCRAN "AVANT D'ENTRER" (GREEN ROOM — PRIORITÉ 2) */}
        {access?.can_join && live.status === 'live' && !hasEnteredRoom ? (
          <div className="m-auto grid w-full max-w-4xl items-center gap-6 rounded-3xl border border-white/10 bg-slate-900 p-6 sm:p-8 lg:grid-cols-12">
            {/* Aperçu caméra locale */}
            <div className="lg:col-span-7">
              <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-slate-950">
                {preJoinCam ? (
                  <video
                    ref={previewVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <span className="mx-auto grid size-16 place-items-center rounded-full bg-indigo-600/30 text-xl font-extrabold text-indigo-200 ring-2 ring-indigo-500/40">
                      {(currentUser?.name || guestName || 'P')[0]?.toUpperCase()}
                    </span>
                    <p className="mt-3 text-xs font-semibold text-slate-300">
                      Caméra coupée à l&apos;entrée
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreJoinMic((v) => !v)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    preJoinMic
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  {preJoinMic ? <Mic className="size-4" /> : <MicOff className="size-4" />}
                  {preJoinMic ? 'Micro activé' : 'Micro coupé à l’entrée'}
                </button>

                <button
                  type="button"
                  onClick={() => setPreJoinCam((v) => !v)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    preJoinCam
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  {preJoinCam ? <Video className="size-4" /> : <VideoOff className="size-4" />}
                  {preJoinCam ? 'Caméra activée' : 'Caméra coupée à l’entrée'}
                </button>
              </div>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                Vos images de test restent dans ce navigateur. Vous gardez toujours le contrôle de vos appareils.
              </p>
            </div>

            {/* Détails & CTA Entrer */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-bold text-indigo-300">
                <ShieldCheck className="size-3.5" />
                Avant d&apos;entrer · Accès contrôlé
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-white">{live.title}</h2>
              <p className="mt-1 text-xs text-slate-400">
                {live.course?.title} · Jusqu&apos;à {live.capacity} participants
              </p>

              <button
                type="button"
                disabled={enteringRoom}
                onClick={handleEnterClass}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b4df6] to-[#7456f8] px-5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:opacity-50"
              >
                <Play className="size-4 fill-white" />
                {enteringRoom ? 'Connexion en cours...' : 'Entrer dans la classe'}
              </button>
            </div>
          </div>
        ) : access?.can_join && live.status === 'live' && hasEnteredRoom ? (
          /* CAS 1B : SALLE LIVE ACTIVE (VIDÉO LIVEKIT OU JITSI + RÉACTIONS + CHAT/MAINS/SALLE D'ATTENTE) */
          <div className="grid flex-1 gap-5 lg:grid-cols-12">
            {/* Scène vidéo + barre de réactions pédagogiques */}
            <div className="flex flex-col gap-3 lg:col-span-8">
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                {videoSession?.provider === 'livekit' ? (
                  <LiveKitStage
                    serverUrl={videoSession.server_url}
                    token={videoSession.token}
                    canShareScreen={videoSession.can_share_screen}
                    initialMicEnabled={preJoinMic}
                    initialCamEnabled={preJoinCam}
                    participantName={videoSession.participant_name}
                  />
                ) : (
                  <iframe
                    title={live.title}
                    src={`https://meet.jit.si/${encodeURIComponent(
                      videoSession?.room_name || live.room_name,
                    )}#config.prejoinPageEnabled=false&config.startWithAudioMuted=${!preJoinMic}&config.startWithVideoMuted=${!preJoinCam}`}
                    allow="camera; microphone; fullscreen; display-capture; autoplay"
                    className="h-[70vh] w-full border-0"
                  />
                )}

                {/* OVERLAY RÉACTIONS FLOTTANTES FAÇON TIKTOK LIVE */}
                <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                  {floatingItems.map((item) => {
                    const reactionMeta = REACTION_MAP[item.type]
                    return (
                      <div
                        key={item.uid}
                        style={{
                          right: `${item.rightOffset}px`,
                          bottom: '68px',
                          '--drift-x': `${item.driftX}px`,
                          '--float-duration': `${item.durationSec}s`,
                        }}
                        className="animate-live-float absolute flex flex-col items-center gap-1"
                      >
                        {item.isHand ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/40 ring-2 ring-amber-200/70">
                            <span>✋</span>
                            <span>{item.senderName} lève la main</span>
                          </span>
                        ) : (
                          <>
                            <span
                              className={`grid size-11 place-items-center rounded-full bg-gradient-to-br text-xl shadow-lg ring-2 ${
                                reactionMeta?.bubbleCls ||
                                'from-indigo-500 to-violet-600 shadow-indigo-500/40 ring-indigo-300/50'
                              }`}
                            >
                              {reactionMeta?.emoji || '✨'}
                            </span>
                            {item.senderName && (
                              <span className="max-w-[120px] truncate rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm">
                                {item.senderName.split(' ')[0]} · {reactionMeta?.label}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Barre de réactions pédagogiques + Main levée */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-900 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {PEDAGOGICAL_REACTIONS.map((item) => {
                    const Icon = item.icon
                    const isPopping = poppingType === item.type
                    return (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handleSendReaction(item.type)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition active:scale-90 hover:bg-white/15 ${
                          isPopping ? 'animate-live-pop border-indigo-400/60 bg-white/20' : ''
                        }`}
                      >
                        <Icon className={`size-3.5 ${item.color}`} />
                        <span>{item.label}</span>
                        {(reactionCounts[item.type] || 0) > 0 && (
                          <span className="rounded-full bg-white/10 px-1.5 text-[10px] font-bold">
                            {reactionCounts[item.type]}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {!access.is_host && (
                  <button
                    type="button"
                    onClick={handleToggleHand}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                      handRaised
                        ? 'bg-amber-500 text-slate-950'
                        : 'border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15'
                    }`}
                  >
                    <Hand className="size-3.5" />
                    <span>{handRaised ? 'Main levée' : 'Lever la main'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* PANNEAU LATÉRAL À ONGLETS : CHAT / MAINS LEVÉES / SALLE D'ATTENTE */}
            <aside className="flex h-[78vh] flex-col rounded-2xl border border-white/10 bg-slate-900 lg:col-span-4">
              <div className="grid grid-cols-3 gap-1 border-b border-white/10 p-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                    activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="size-3.5" />
                  Chat ({messages.length})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('hands')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                    activeTab === 'hands' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Hand className="size-3.5" />
                  Mains ({raisedHands.length})
                </button>

                {showWaitingTab ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('waiting')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                      activeTab === 'waiting'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Users className="size-3.5" />
                    Attente ({pendingRequests.length})
                  </button>
                ) : (
                  <div className="flex items-center justify-center text-[10px] font-semibold text-slate-500">
                    {videoSession?.provider === 'livekit' ? 'LiveKit' : 'Jitsi'}
                  </div>
                )}
              </div>

              {/* ONGLET CHAT */}
              {activeTab === 'chat' && (
                <div className="flex flex-1 flex-col overflow-hidden p-4">
                  <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                    {messages.length === 0 ? (
                      <p className="py-10 text-center text-xs text-slate-500">
                        Aucun message pour le moment. Lancez la discussion !
                      </p>
                    ) : (
                      messages.map((msg) => (
                        <div key={msg.id} className="rounded-xl bg-white/5 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-indigo-300">
                              {msg.sender_name}
                              {msg.sender_role === 'teacher' && (
                                <span className="ml-1.5 rounded bg-indigo-500/30 px-1.5 py-0.5 text-[9px] uppercase text-indigo-200">
                                  Formateur
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {new Date(msg.created_at).toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-line text-xs text-slate-200">
                            {msg.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Votre message..."
                      className="h-10 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 text-xs text-white outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || !messageInput.trim()}
                      className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-3.5 text-white transition hover:bg-indigo-500 disabled:opacity-40"
                    >
                      <Send className="size-4" />
                    </button>
                  </form>
                </div>
              )}

              {/* ONGLET MAINS LEVÉES & RÉACTIONS */}
              {activeTab === 'hands' && (
                <div className="flex-1 space-y-4 overflow-y-auto p-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Mains levées ({raisedHands.length})
                    </h3>
                    {raisedHands.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                        Personne n&apos;a levé la main.
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2">
                        {raisedHands.map((h) => (
                          <li
                            key={h.id}
                            className="flex items-center justify-between rounded-xl bg-amber-500/10 px-3 py-2.5 text-xs ring-1 ring-amber-500/20"
                          >
                            <span className="font-bold text-amber-200">{h.participant_name}</span>
                            <Hand className="size-4 text-amber-400" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="border-t border-white/10 pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Réactions reçues
                    </h3>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {PEDAGOGICAL_REACTIONS.map((item) => {
                        const Icon = item.icon
                        return (
                          <div
                            key={item.type}
                            className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs"
                          >
                            <span className="inline-flex items-center gap-1.5 text-slate-300">
                              <Icon className={`size-3.5 ${item.color}`} />
                              {item.label}
                            </span>
                            <span className="font-extrabold text-white">
                              {reactionCounts[item.type] || 0}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ONGLET SALLE D'ATTENTE (PROF UNIQUEMENT) */}
              {activeTab === 'waiting' && showWaitingTab && (
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {pendingRequests.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-slate-400">
                      Aucune demande en attente.
                    </div>
                  ) : (
                    pendingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                      >
                        <p className="text-xs font-bold text-white">{req.guest_name}</p>
                        {req.guest_email && (
                          <p className="text-[11px] text-slate-400">{req.guest_email}</p>
                        )}
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleReviewRequest(req.id, 'approved')}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                          >
                            <CheckCircle2 className="size-3.5" />
                            Accepter
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewRequest(req.id, 'rejected')}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-rose-600/80 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600"
                          >
                            <XCircle className="size-3.5" />
                            Refuser
                          </button>
                        </div>
                      </div>
                    ))
                  )}

                  {approvedRequests.length > 0 && (
                    <div className="border-t border-white/10 pt-3">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Invités admis ({approvedRequests.length})
                      </p>
                      <ul className="space-y-1.5">
                        {approvedRequests.map((req) => (
                          <li
                            key={req.id}
                            className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs"
                          >
                            <span className="truncate text-slate-200">{req.guest_name}</span>
                            <span className="text-[10px] font-bold uppercase text-emerald-400">
                              Admis
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </aside>
          </div>
        ) : live.status === 'scheduled' ? (
          /* CAS 2 : SÉANCE PROGRAMMÉE PAS ENCORE DÉMARRÉE */
          <div className="m-auto max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
            <Calendar className="mx-auto size-10 text-indigo-400" />
            <h2 className="mt-4 text-lg font-extrabold text-white">Séance programmée</h2>
            <p className="mt-2 text-xs text-slate-400">
              Prévue le{' '}
              {live.starts_at
                ? new Date(live.starts_at).toLocaleString('fr-FR', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                  })
                : 'bientôt'}
              .
            </p>
            {access?.is_host ? (
              <button
                type="button"
                disabled={startingHost}
                onClick={handleStartScheduledByHost}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
              >
                <Radio className="size-4" />
                {startingHost ? 'Ouverture...' : 'Démarrer le direct maintenant'}
              </button>
            ) : (
              <p className="mt-4 text-xs text-indigo-300">
                Revenez sur cette page dès que le formateur aura ouvert la salle.
              </p>
            )}
          </div>
        ) : live.status === 'ended' || live.status === 'cancelled' ? (
          /* CAS 3 : LIVE TERMINÉ / ANNULÉ */
          <div className="m-auto max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
            <Radio className="mx-auto size-10 text-slate-500" />
            <h2 className="mt-4 text-lg font-extrabold">
              {live.status === 'cancelled' ? 'Cette séance a été annulée' : 'Ce live est terminé'}
            </h2>
            <p className="mt-2 text-xs text-slate-400">
              La salle est fermée et ne peut plus être rejointe.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500"
            >
              Retour au catalogue
            </Link>
          </div>
        ) : access?.waiting_room_required || access?.guest_registration_required ? (
          /* CAS 4 : ENTRÉE LIBRE (NOM + EMAIL) OU SALLE D'ATTENTE INVITÉ */
          <div className="m-auto w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300">
              {access.guest_registration_required ? (
                <>
                  <Globe className="size-3.5" />
                  Entrée libre · Admission immédiate
                </>
              ) : (
                <>
                  <ShieldCheck className="size-3.5" />
                  Salle d&apos;attente activée
                </>
              )}
            </span>
            <h2 className="mt-4 text-xl font-extrabold text-white">{live.title}</h2>
            <p className="mt-1 text-xs text-slate-400">
              Animé par {live.teacher?.name || 'votre formateur'}
            </p>

            {requestStatus === 'pending' && requestToken ? (
              <div className="mt-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-5 text-center">
                <Clock className="mx-auto size-8 animate-pulse text-indigo-400" />
                <p className="mt-3 text-sm font-bold text-white">Demande envoyée !</p>
                <p className="mt-1 text-xs text-indigo-200/80">
                  En attente de validation par le formateur. Vous entrerez automatiquement dès
                  qu&apos;il acceptera.
                </p>
              </div>
            ) : requestStatus === 'rejected' ? (
              <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-center">
                <XCircle className="mx-auto size-8 text-rose-400" />
                <p className="mt-3 text-sm font-bold text-white">Demande refusée</p>
                <p className="mt-1 text-xs text-rose-200/80">
                  Le formateur n&apos;a pas accepté votre entrée dans ce live.
                </p>
              </div>
            ) : (
              <form onSubmit={handleRequestJoin} className="mt-6 space-y-4">
                {requestError && (
                  <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300">
                    {requestError}
                  </p>
                )}
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Votre nom complet
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Ex. Awa Ndiaye"
                    className="h-11 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Votre adresse email{' '}
                    {access.guest_registration_required ? '(obligatoire)' : '(facultatif)'}
                  </label>
                  <input
                    type="email"
                    required={access.guest_registration_required}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="awa@exemple.com"
                    className="h-11 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={requesting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                >
                  {requesting
                    ? 'Traitement...'
                    : access.guest_registration_required
                      ? 'Rejoindre le live maintenant'
                      : 'Demander à rejoindre le live'}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* CAS 5 : ACCÈS REFUSÉ (CAPACITÉ ATTEINTE OU INSCRITS UNIQUEMENT) */
          <div className="m-auto max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 text-center">
            <Lock className="mx-auto size-10 text-amber-400" />
            <h2 className="mt-4 text-lg font-extrabold text-white">
              {access?.reason === 'CAPACITY_FULL'
                ? 'Salle complète'
                : 'Accès réservé aux apprenants'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {access?.reason === 'CAPACITY_FULL'
                ? `Cette séance a atteint sa capacité maximale de ${live.capacity} participants.`
                : access?.reason === 'LOGIN_REQUIRED'
                  ? 'Ce live est réservé aux personnes inscrites aux cours de ce formateur. Connectez-vous pour vérifier votre accès.'
                  : 'Vous devez suivre au moins un cours de ce formateur pour accéder directement à ce live.'}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {access?.reason === 'LOGIN_REQUIRED' ? (
                <button
                  type="button"
                  onClick={() =>
                    navigate('/login', {
                      state: {
                        from: location.pathname,
                        message: 'Connectez-vous pour rejoindre le live.',
                      },
                    })
                  }
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500"
                >
                  Se connecter
                </button>
              ) : (
                <Link
                  to={live.course_id ? `/courses/${live.course_id}` : '/'}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-500"
                >
                  Voir le cours
                </Link>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
