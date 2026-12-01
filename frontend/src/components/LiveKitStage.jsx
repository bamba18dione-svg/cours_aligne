import { useEffect, useRef, useState } from 'react'
import { Room, RoomEvent, Track } from 'livekit-client'
import { Mic, MicOff, MonitorUp, Video, VideoOff, Wifi, WifiOff } from 'lucide-react'

function VideoTile({ track, label, isLocal, isScreen }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el || !track) return
    track.attach(el)
    return () => {
      track.detach(el)
    }
  }, [track])

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-slate-900 ${
        isScreen ? 'col-span-full aspect-video' : 'aspect-video'
      }`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal}
        className="h-full w-full object-cover"
      />
      <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
        {label}
        {isLocal ? ' (Vous)' : ''}
        {isScreen ? ' · Écran' : ''}
      </span>
    </div>
  )
}

function AudioTrackPlayer({ track }) {
  const audioRef = useRef(null)
  useEffect(() => {
    const el = audioRef.current
    if (!el || !track) return
    track.attach(el)
    return () => {
      track.detach(el)
    }
  }, [track])
  return <audio ref={audioRef} autoPlay />
}

export function LiveKitStage({
  serverUrl,
  token,
  canShareScreen,
  initialMicEnabled = false,
  initialCamEnabled = false,
  participantName,
}) {
  const roomRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [connError, setConnError] = useState('')
  const [micOn, setMicOn] = useState(initialMicEnabled)
  const [camOn, setCamOn] = useState(initialCamEnabled)
  const [screenOn, setScreenOn] = useState(false)
  const [videoTiles, setVideoTiles] = useState([])
  const [audioTracks, setAudioTracks] = useState([])

  useEffect(() => {
    const room = new Room({ adaptiveStream: true, dynacast: true })
    roomRef.current = room

    const syncTracks = () => {
      const nextVideos = []
      const nextAudios = []

      const collectParticipant = (participant, isLocal) => {
        const displayName = participant.name || participant.identity
        participant.trackPublications.forEach((pub) => {
          const track = pub.track
          if (!track || pub.isMuted) return
          if (track.kind === Track.Kind.Video) {
            nextVideos.push({
              sid: pub.trackSid || `${participant.identity}-${pub.source}`,
              track,
              label: displayName,
              isLocal,
              isScreen: pub.source === Track.Source.ScreenShare,
            })
          } else if (track.kind === Track.Kind.Audio && !isLocal) {
            nextAudios.push({
              sid: pub.trackSid || `${participant.identity}-audio`,
              track,
            })
          }
        })
      }

      collectParticipant(room.localParticipant, true)
      room.remoteParticipants.forEach((p) => collectParticipant(p, false))

      setVideoTiles(nextVideos)
      setAudioTracks(nextAudios)
    }

    room
      .on(RoomEvent.Connected, () => {
        setConnected(true)
        syncTracks()
      })
      .on(RoomEvent.Disconnected, () => {
        setConnected(false)
      })
      .on(RoomEvent.TrackSubscribed, syncTracks)
      .on(RoomEvent.TrackUnsubscribed, syncTracks)
      .on(RoomEvent.LocalTrackPublished, syncTracks)
      .on(RoomEvent.LocalTrackUnpublished, syncTracks)
      .on(RoomEvent.TrackMuted, syncTracks)
      .on(RoomEvent.TrackUnmuted, syncTracks)
      .on(RoomEvent.ParticipantConnected, syncTracks)
      .on(RoomEvent.ParticipantDisconnected, syncTracks)

    let cancelled = false
    room
      .connect(serverUrl, token)
      .then(async () => {
        if (cancelled) return
        if (initialMicEnabled) {
          await room.localParticipant.setMicrophoneEnabled(true).catch(() => setMicOn(false))
        }
        if (initialCamEnabled) {
          await room.localParticipant.setCameraEnabled(true).catch(() => setCamOn(false))
        }
        syncTracks()
      })
      .catch((err) => {
        if (!cancelled) {
          setConnError(err?.message || 'Impossible de se connecter au serveur LiveKit.')
        }
      })

    return () => {
      cancelled = true
      room.disconnect()
      roomRef.current = null
    }
  }, [serverUrl, token, initialMicEnabled, initialCamEnabled])

  const toggleMic = async () => {
    const room = roomRef.current
    if (!room) return
    const next = !micOn
    try {
      await room.localParticipant.setMicrophoneEnabled(next)
      setMicOn(next)
    } catch {
      setConnError('Impossible d’accéder au microphone.')
    }
  }

  const toggleCam = async () => {
    const room = roomRef.current
    if (!room) return
    const next = !camOn
    try {
      await room.localParticipant.setCameraEnabled(next)
      setCamOn(next)
    } catch {
      setConnError('Impossible d’accéder à la caméra.')
    }
  }

  const toggleScreen = async () => {
    const room = roomRef.current
    if (!room || !canShareScreen) return
    const next = !screenOn
    try {
      await room.localParticipant.setScreenShareEnabled(next)
      setScreenOn(next)
    } catch {
      setScreenOn(false)
    }
  }

  return (
    <div className="flex h-[70vh] flex-col justify-between bg-slate-950 p-4">
      {/* Statut LiveKit */}
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-indigo-200">
          {connected ? (
            <>
              <Wifi className="size-3.5 text-emerald-400" />
              LiveKit Cloud connecté
            </>
          ) : (
            <>
              <WifiOff className="size-3.5 text-amber-400" />
              Connexion LiveKit...
            </>
          )}
        </span>
        {connError && <span className="text-xs font-semibold text-rose-400">{connError}</span>}
      </div>

      {/* Grille vidéo */}
      <div className="my-4 flex-1 overflow-y-auto">
        {videoTiles.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-indigo-600/30 text-2xl font-extrabold text-indigo-200 ring-2 ring-indigo-500/40">
              {(participantName || 'L')[0]?.toUpperCase()}
            </span>
            <p className="mt-4 text-sm font-bold text-white">
              La caméra est coupée. Le son reste disponible.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Activez votre caméra ou partagez votre écran avec les commandes ci-dessous.
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              videoTiles.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {videoTiles.map((tile) => (
              <VideoTile
                key={tile.sid}
                track={tile.track}
                label={tile.label}
                isLocal={tile.isLocal}
                isScreen={tile.isScreen}
              />
            ))}
          </div>
        )}

        {audioTracks.map((a) => (
          <AudioTrackPlayer key={a.sid} track={a.track} />
        ))}
      </div>

      {/* Commandes audio / vidéo / partage d'écran LiveKit */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={toggleMic}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
            micOn
              ? 'bg-white/15 text-white hover:bg-white/25'
              : 'bg-rose-600/90 text-white hover:bg-rose-600'
          }`}
        >
          {micOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
          <span>{micOn ? 'Micro actif' : 'Micro coupé'}</span>
        </button>

        <button
          type="button"
          onClick={toggleCam}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
            camOn
              ? 'bg-white/15 text-white hover:bg-white/25'
              : 'bg-rose-600/90 text-white hover:bg-rose-600'
          }`}
        >
          {camOn ? <Video className="size-4" /> : <VideoOff className="size-4" />}
          <span>{camOn ? 'Caméra active' : 'Caméra coupée'}</span>
        </button>

        {canShareScreen && (
          <button
            type="button"
            onClick={toggleScreen}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              screenOn
                ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <MonitorUp className="size-4" />
            <span>{screenOn ? 'Arrêter le partage' : 'Partager mon écran'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
