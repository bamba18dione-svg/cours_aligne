import { randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../../config/env.js'
import { BadRequestError, ForbiddenError, NotFoundError } from '../../shared/errors.js'
import { LIVE_REACTION_TYPES, type LiveReactionType } from './live-interaction.models.js'
import { LiveRepository } from './live.repository.js'
import type {
  IssueVideoTokenInput,
  RequestJoinInput,
  ScheduleLiveInput,
  SendMessageInput,
  SendReactionInput,
  StartLiveInput,
  ToggleHandInput,
} from './live.schema.js'

export interface LiveViewer {
  userId: string
  role: string
}

export class LiveService {
  constructor(private readonly lives = new LiveRepository()) {}

  async listTeacherLives(teacherId: string) {
    const sessions = await this.lives.listByTeacher(teacherId)
    const serialized = sessions.map((session) => session.toSafeJSON())
    return {
      lives: serialized,
      summary: {
        scheduled: serialized.filter((s) => s.status === 'scheduled').length,
        live: serialized.filter((s) => s.status === 'live').length,
        ended: serialized.filter((s) => s.status === 'ended').length,
        max_capacity: 30,
      },
    }
  }

  async getTeacherLiveDetail(teacherId: string, liveId: string) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Séance en direct introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Vous ne pouvez consulter que vos propres directs.')
    }

    const requests = await this.lives.listJoinRequests(liveId)
    const approvedCount = requests.filter((r) => r.status === 'approved').length

    return {
      live: session.toSafeJSON({ includeRoom: true, reservedCount: approvedCount }),
      requests: requests.map((r) => r.toSafeJSON()),
    }
  }

  async scheduleLive(teacherId: string, input: ScheduleLiveInput) {
    const course = await this.lives.findCourseById(input.course_id)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire de ce cours peut programmer un direct.')
    }
    if (!course.isPublished) {
      throw new BadRequestError('Le cours doit être publié avant de programmer un direct.')
    }

    const publicToken = randomBytes(24).toString('hex')
    const roomName = `cours-alygne-live-${randomBytes(10).toString('hex')}`

    const created = await this.lives.createSession({
      courseId: input.course_id,
      teacherId,
      title: input.title,
      description: input.description || null,
      accessType: input.access_type,
      publicToken,
      roomName,
      status: 'scheduled',
      startsAt: new Date(input.starts_at),
      endsAt: new Date(input.ends_at),
      capacity: input.capacity,
      startedAt: null,
    })

    const session = (await this.lives.findById(created.id)) ?? created
    return session.toSafeJSON({ includeRoom: true, reservedCount: 0 })
  }

  async startLive(teacherId: string, courseId: string, input: StartLiveInput) {
    const course = await this.lives.findCourseById(courseId)
    if (!course) throw new NotFoundError('Cours introuvable.')
    if (course.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire de ce cours peut démarrer un live.')
    }

    await this.lives.endActiveByCourse(courseId)

    const now = new Date()
    const defaultEnd = input.ends_at
      ? new Date(input.ends_at)
      : new Date(now.getTime() + 60 * 60_000)

    const publicToken = randomBytes(24).toString('hex')
    const roomName = `cours-alygne-live-${randomBytes(10).toString('hex')}`

    const created = await this.lives.createSession({
      courseId,
      teacherId,
      title: input.title,
      description: input.description || null,
      accessType: input.access_type,
      publicToken,
      roomName,
      status: 'live',
      startsAt: now,
      endsAt: defaultEnd,
      capacity: input.capacity ?? 30,
      startedAt: now,
    })

    const session = (await this.lives.findById(created.id)) ?? created
    return session.toSafeJSON({ includeRoom: true, reservedCount: 0 })
  }

  async startScheduledLive(teacherId: string, liveId: string) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Séance introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire peut démarrer cette séance.')
    }
    if (session.status !== 'scheduled') {
      throw new BadRequestError('Seule une séance programmée peut être démarrée.')
    }

    await this.lives.endActiveByCourse(session.courseId)
    const updated = (await this.lives.startScheduledSession(liveId)) ?? session
    return updated.toSafeJSON({ includeRoom: true })
  }

  async cancelScheduledLive(teacherId: string, liveId: string) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Séance introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire peut annuler cette séance.')
    }
    if (session.status !== 'scheduled') {
      throw new BadRequestError('Seule une séance programmée peut être annulée.')
    }

    const updated = (await this.lives.cancelSession(liveId)) ?? session
    return updated.toSafeJSON()
  }

  async endLive(teacherId: string, liveId: string) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Session live introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire peut terminer ce live.')
    }

    const updated = (await this.lives.endSession(liveId)) ?? session
    return updated.toSafeJSON()
  }

  async getActiveCourseLive(courseId: string, viewer?: LiveViewer) {
    const session = await this.lives.findActiveByCourse(courseId)
    const nextScheduled = session ? null : await this.lives.findNextScheduledByCourse(courseId)

    if (!session) {
      return {
        live: null,
        scheduled: nextScheduled ? nextScheduled.toSafeJSON() : null,
      }
    }

    const isHost = viewer?.userId === session.teacherId
    return {
      live: session.toSafeJSON({ includeRoom: isHost }),
      scheduled: null,
      is_host: isHost,
    }
  }

  async getPublicLive(publicToken: string, viewer?: LiveViewer) {
    const session = await this.lives.findByPublicToken(publicToken)
    if (!session) throw new NotFoundError('Lien de live introuvable.')

    const reservedCount = await this.lives.countApprovedAdmissions(session.id)
    const isHost = viewer?.userId === session.teacherId

    if (session.status === 'ended' || session.status === 'cancelled') {
      return {
        live: session.toSafeJSON({ reservedCount }),
        access: {
          can_join: false,
          is_host: isHost,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: session.status === 'cancelled' ? 'LIVE_CANCELLED' : 'LIVE_ENDED',
        },
      }
    }

    if (session.status === 'scheduled') {
      return {
        live: session.toSafeJSON({ includeRoom: isHost, reservedCount }),
        access: {
          can_join: false,
          is_host: isHost,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: 'LIVE_SCHEDULED',
        },
      }
    }

    // 0. Le prof propriétaire entre toujours directement comme hôte
    if (isHost) {
      return {
        live: session.toSafeJSON({ includeRoom: true, reservedCount }),
        access: {
          can_join: true,
          is_host: true,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: 'HOST',
        },
      }
    }

    // Vérification capacité (places disponibles)
    if (reservedCount >= session.capacity) {
      return {
        live: session.toSafeJSON({ reservedCount }),
        access: {
          can_join: false,
          is_host: false,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: 'CAPACITY_FULL',
        },
      }
    }

    // Mode 2 : lien public direct (Entrée libre : nom + email pour invités non connectés)
    if (session.accessType === 'public_direct') {
      if (!viewer) {
        return {
          live: session.toSafeJSON({ reservedCount }),
          access: {
            can_join: false,
            is_host: false,
            waiting_room_required: false,
            guest_registration_required: true,
            reason: 'GUEST_REGISTRATION_REQUIRED',
          },
        }
      }

      return {
        live: session.toSafeJSON({ includeRoom: true, reservedCount }),
        access: {
          can_join: true,
          is_host: false,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: 'PUBLIC_DIRECT',
        },
      }
    }

    // Mode 1 : accès direct uniquement pour ceux qui suivent les cours du prof
    if (session.accessType === 'enrolled_only') {
      if (!viewer) {
        return {
          live: session.toSafeJSON({ reservedCount }),
          access: {
            can_join: false,
            is_host: false,
            waiting_room_required: false,
            guest_registration_required: false,
            reason: 'LOGIN_REQUIRED',
          },
        }
      }

      const enrolled = await this.lives.isStudentEnrolledWithTeacher(
        viewer.userId,
        session.teacherId,
      )
      return {
        live: session.toSafeJSON({ includeRoom: enrolled, reservedCount }),
        access: {
          can_join: enrolled,
          is_host: false,
          waiting_room_required: false,
          guest_registration_required: false,
          reason: enrolled ? 'ENROLLED' : 'ENROLLMENT_REQUIRED',
        },
      }
    }

    // Mode 3 : lien public avec salle d'attente (le prof valide les demandes)
    return {
      live: session.toSafeJSON({ reservedCount }),
      access: {
        can_join: false,
        is_host: false,
        waiting_room_required: true,
        guest_registration_required: false,
        reason: 'WAITING_ROOM_REQUIRED',
      },
    }
  }

  async requestJoin(publicToken: string, input: RequestJoinInput, viewer?: LiveViewer) {
    const session = await this.lives.findByPublicToken(publicToken)
    if (!session) throw new NotFoundError('Lien de live introuvable.')
    if (session.status !== 'live') throw new BadRequestError('Ce live n’est pas ouvert.')
    if (session.accessType !== 'public_waiting_room' && session.accessType !== 'public_direct') {
      throw new BadRequestError('Ce live ne permet pas l’accès par lien invité.')
    }

    const reservedCount = await this.lives.countApprovedAdmissions(session.id)
    if (reservedCount >= session.capacity) {
      throw new BadRequestError('La salle est complète (capacité maximale atteinte).')
    }

    let guestName = input.guest_name?.trim() || ''
    let guestEmail = input.guest_email?.trim() || null
    if (viewer && (!guestName || !guestEmail)) {
      const user = await this.lives.findUserById(viewer.userId)
      if (!guestName) guestName = user?.name || ''
      if (!guestEmail) guestEmail = user?.email || null
    }

    if (guestName.length < 2) {
      throw new BadRequestError('Veuillez renseigner votre nom (au moins 2 caractères).')
    }
    if (session.accessType === 'public_direct' && !guestEmail) {
      throw new BadRequestError('Veuillez renseigner votre adresse email pour entrer.')
    }

    const requestToken = randomBytes(24).toString('hex')

    // Mode 2 (Entrée libre) : admission immédiate + décompte de place
    if (session.accessType === 'public_direct') {
      const admission = await this.lives.createJoinRequest({
        liveSessionId: session.id,
        userId: viewer?.userId ?? null,
        guestName,
        guestEmail,
        requestToken,
        status: 'approved',
        reviewedAt: new Date(),
      })

      return {
        request: admission.toSafeJSON(),
        request_token: admission.requestToken,
        can_join: true,
        room_name: session.roomName,
        live: session.toSafeJSON({ includeRoom: true, reservedCount: reservedCount + 1 }),
      }
    }

    // Mode 3 (Salle d'attente) : demande en attente de validation par le prof
    const joinRequest = await this.lives.createJoinRequest({
      liveSessionId: session.id,
      userId: viewer?.userId ?? null,
      guestName,
      guestEmail,
      requestToken,
      status: 'pending',
    })

    return {
      request: joinRequest.toSafeJSON(),
      request_token: joinRequest.requestToken,
      can_join: false,
    }
  }

  async getRequestStatus(publicToken: string, requestToken: string) {
    const session = await this.lives.findByPublicToken(publicToken)
    if (!session) throw new NotFoundError('Lien de live introuvable.')

    const joinRequest = await this.lives.findJoinRequestByToken(session.id, requestToken)
    if (!joinRequest) throw new NotFoundError('Demande introuvable.')

    if (session.status === 'ended' || session.status === 'cancelled') {
      return { status: 'ended', can_join: false }
    }

    if (joinRequest.status === 'approved') {
      const reservedCount = await this.lives.countApprovedAdmissions(session.id)
      return {
        status: 'approved',
        can_join: true,
        room_name: session.roomName,
        live: session.toSafeJSON({ includeRoom: true, reservedCount }),
      }
    }

    return {
      status: joinRequest.status,
      can_join: false,
    }
  }

  async listJoinRequests(teacherId: string, liveId: string) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Session live introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire peut voir les demandes.')
    }

    const items = await this.lives.listJoinRequests(liveId)
    return items.map((item) => item.toSafeJSON())
  }

  async reviewJoinRequest(
    teacherId: string,
    liveId: string,
    requestId: string,
    decision: 'approved' | 'rejected',
  ) {
    const session = await this.lives.findById(liveId)
    if (!session) throw new NotFoundError('Session live introuvable.')
    if (session.teacherId !== teacherId) {
      throw new ForbiddenError('Seul le formateur propriétaire peut traiter les demandes.')
    }

    const existing = await this.lives.findJoinRequestById(requestId)
    if (!existing || existing.liveSessionId !== liveId) {
      throw new NotFoundError('Demande introuvable pour ce live.')
    }

    if (decision === 'approved' && existing.status !== 'approved') {
      const reservedCount = await this.lives.countApprovedAdmissions(liveId)
      if (reservedCount >= session.capacity) {
        throw new BadRequestError('La salle a atteint sa capacité maximale.')
      }
    }

    const updated = (await this.lives.reviewJoinRequest(requestId, decision)) ?? existing
    return updated.toSafeJSON()
  }

  /** Vérifie que l'appelant (prof, apprenant autorisé ou invité admis) a le droit d'interagir dans le live */
  private async resolveAuthorizedParticipant(
    publicToken: string,
    viewer?: LiveViewer,
    requestToken?: string,
    fallbackName?: string,
  ) {
    const session = await this.lives.findByPublicToken(publicToken)
    if (!session) throw new NotFoundError('Lien de live introuvable.')
    if (session.status !== 'live') {
      throw new BadRequestError('Cette séance n’est pas ouverte.')
    }

    if (viewer?.userId === session.teacherId) {
      const user = await this.lives.findUserById(viewer.userId)
      return {
        session,
        isHost: true,
        userId: viewer.userId,
        participantKey: `usr_${viewer.userId}`,
        participantName: user?.name || 'Formateur',
        participantRole: 'teacher',
      }
    }

    if (requestToken) {
      const req = await this.lives.findJoinRequestByToken(session.id, requestToken)
      if (req && req.status === 'approved') {
        return {
          session,
          isHost: false,
          userId: req.userId ?? viewer?.userId ?? null,
          participantKey: req.userId ? `usr_${req.userId}` : `gst_${req.id}`,
          participantName: req.guestName,
          participantRole: viewer?.role || 'guest',
        }
      }
    }

    if (viewer) {
      const user = await this.lives.findUserById(viewer.userId)
      if (session.accessType === 'public_direct') {
        return {
          session,
          isHost: false,
          userId: viewer.userId,
          participantKey: `usr_${viewer.userId}`,
          participantName: user?.name || fallbackName || 'Apprenant',
          participantRole: viewer.role,
        }
      }
      if (session.accessType === 'enrolled_only') {
        const enrolled = await this.lives.isStudentEnrolledWithTeacher(
          viewer.userId,
          session.teacherId,
        )
        if (enrolled) {
          return {
            session,
            isHost: false,
            userId: viewer.userId,
            participantKey: `usr_${viewer.userId}`,
            participantName: user?.name || fallbackName || 'Apprenant',
            participantRole: viewer.role,
          }
        }
      }
    }

    throw new ForbiddenError('Vous n’êtes pas autorisé à accéder à ce live.')
  }

  async getLiveEvents(publicToken: string, viewer?: LiveViewer, requestToken?: string) {
    const { session } = await this.resolveAuthorizedParticipant(publicToken, viewer, requestToken)

    const [messages, reactions, raisedHands, reservedCount] = await Promise.all([
      this.lives.listMessages(session.id, 100),
      this.lives.listReactions(session.id),
      this.lives.listRaisedHands(session.id),
      this.lives.countApprovedAdmissions(session.id),
    ])

    const reactionCounts: Record<LiveReactionType, number> = {
      heart: 0,
      applause: 0,
      understood: 0,
      question: 0,
      slow_down: 0,
    }
    for (const r of reactions) {
      if (LIVE_REACTION_TYPES.includes(r.reactionType)) {
        reactionCounts[r.reactionType] += 1
      }
    }

    return {
      status: session.status,
      reserved_count: reservedCount,
      capacity: session.capacity,
      messages: messages.map((m) => m.toSafeJSON()),
      reaction_counts: reactionCounts,
      recent_reactions: reactions.slice(0, 12).map((r) => r.toSafeJSON()),
      raised_hands: raisedHands.map((h) => h.toSafeJSON()),
    }
  }

  async sendMessage(publicToken: string, input: SendMessageInput, viewer?: LiveViewer) {
    const actor = await this.resolveAuthorizedParticipant(
      publicToken,
      viewer,
      input.request_token,
      input.sender_name,
    )

    const message = await this.lives.createMessage({
      liveSessionId: actor.session.id,
      userId: actor.userId,
      senderName: actor.participantName,
      senderRole: actor.participantRole,
      content: input.content,
    })

    return message.toSafeJSON()
  }

  async sendReaction(publicToken: string, input: SendReactionInput, viewer?: LiveViewer) {
    const actor = await this.resolveAuthorizedParticipant(
      publicToken,
      viewer,
      input.request_token,
      input.sender_name,
    )

    const reaction = await this.lives.createReaction({
      liveSessionId: actor.session.id,
      userId: actor.userId,
      senderName: actor.participantName,
      reactionType: input.type,
    })

    return reaction.toSafeJSON()
  }

  async toggleRaisedHand(publicToken: string, input: ToggleHandInput, viewer?: LiveViewer) {
    const actor = await this.resolveAuthorizedParticipant(
      publicToken,
      viewer,
      input.request_token,
      input.participant_name,
    )

    const hand = await this.lives.upsertRaisedHand({
      liveSessionId: actor.session.id,
      userId: actor.userId,
      participantKey: actor.participantKey,
      participantName: actor.participantName,
      isRaised: input.is_raised,
    })

    return hand.toSafeJSON()
  }

  /** Priorité 3 : délivre un JWT LiveKit signé si LIVEKIT_* est configuré, sinon bascule sur Jitsi */
  async issueVideoToken(publicToken: string, input: IssueVideoTokenInput, viewer?: LiveViewer) {
    const actor = await this.resolveAuthorizedParticipant(publicToken, viewer, input.request_token)

    const livekitUrl = env.LIVEKIT_URL
    const apiKey = env.LIVEKIT_API_KEY
    const apiSecret = env.LIVEKIT_API_SECRET

    if (livekitUrl && apiKey && apiSecret) {
      const nowSec = Math.floor(Date.now() / 1000)
      const ttlSeconds = 600
      const canPublishSources = actor.isHost
        ? ['microphone', 'camera', 'screen_share', 'screen_share_audio']
        : ['microphone', 'camera']

      const payload = {
        iss: apiKey,
        sub: actor.participantKey,
        name: actor.participantName,
        nbf: nowSec,
        exp: nowSec + ttlSeconds,
        metadata: JSON.stringify({ role: actor.participantRole, is_host: actor.isHost }),
        video: {
          roomJoin: true,
          room: actor.session.roomName,
          canPublish: true,
          canSubscribe: true,
          canPublishData: false,
          canPublishSources,
          roomAdmin: actor.isHost,
          roomRecord: false,
        },
      }

      const token = jwt.sign(payload, apiSecret, { algorithm: 'HS256' })

      return {
        provider: 'livekit' as const,
        server_url: livekitUrl,
        token,
        room_name: actor.session.roomName,
        participant_identity: actor.participantKey,
        participant_name: actor.participantName,
        is_host: actor.isHost,
        can_share_screen: actor.isHost,
        expires_in_seconds: ttlSeconds,
      }
    }

    return {
      provider: 'jitsi' as const,
      room_name: actor.session.roomName,
      participant_identity: actor.participantKey,
      participant_name: actor.participantName,
      is_host: actor.isHost,
      can_share_screen: actor.isHost,
    }
  }
}
