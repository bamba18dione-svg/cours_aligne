import { Course } from '../courses/course.model.js'
import { Enrollment } from '../enrollments/enrollment.model.js'
import { User } from '../users/user.model.js'
import {
  LiveMessage,
  LiveRaisedHand,
  LiveReaction,
  type LiveReactionType,
} from './live-interaction.models.js'
import { LiveJoinRequest, type LiveRequestStatus } from './live-join-request.model.js'
import { LiveSession, type LiveAccessType, type LiveStatus } from './live-session.model.js'

export class LiveRepository {
  findCourseById(courseId: string): Promise<Course | null> {
    return Course.findByPk(courseId)
  }

  findUserById(userId: string): Promise<User | null> {
    return User.findByPk(userId)
  }

  listByTeacher(teacherId: string): Promise<LiveSession[]> {
    return LiveSession.findAll({
      where: { teacherId },
      include: [
        { model: Course, as: 'course', attributes: ['id', 'title'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
        { model: LiveJoinRequest, as: 'joinRequests', attributes: ['id', 'status'] },
      ],
      order: [
        ['startsAt', 'DESC'],
        ['createdAt', 'DESC'],
      ],
    })
  }

  findActiveByCourse(courseId: string): Promise<LiveSession | null> {
    return LiveSession.findOne({
      where: { courseId, status: 'live' },
      include: [
        { model: Course, as: 'course', attributes: ['id', 'title'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
        { model: LiveJoinRequest, as: 'joinRequests', attributes: ['id', 'status'] },
      ],
      order: [['startedAt', 'DESC']],
    })
  }

  findNextScheduledByCourse(courseId: string): Promise<LiveSession | null> {
    return LiveSession.findOne({
      where: { courseId, status: 'scheduled' },
      include: [
        { model: Course, as: 'course', attributes: ['id', 'title'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
      ],
      order: [['startsAt', 'ASC']],
    })
  }

  findById(id: string): Promise<LiveSession | null> {
    return LiveSession.findByPk(id, {
      include: [
        { model: Course, as: 'course', attributes: ['id', 'title'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
        { model: LiveJoinRequest, as: 'joinRequests' },
      ],
    })
  }

  findByPublicToken(publicToken: string): Promise<LiveSession | null> {
    return LiveSession.findOne({
      where: { publicToken },
      include: [
        { model: Course, as: 'course', attributes: ['id', 'title'] },
        { model: User, as: 'teacher', attributes: ['id', 'name'] },
        { model: LiveJoinRequest, as: 'joinRequests', attributes: ['id', 'status'] },
      ],
    })
  }

  async endActiveByCourse(courseId: string): Promise<void> {
    await LiveSession.update(
      { status: 'ended', endedAt: new Date() },
      { where: { courseId, status: 'live' } },
    )
  }

  createSession(data: {
    courseId: string
    teacherId: string
    title: string
    description?: string | null
    accessType: LiveAccessType
    publicToken: string
    roomName: string
    status: LiveStatus
    startsAt: Date
    endsAt?: Date | null
    capacity: number
    startedAt?: Date | null
  }): Promise<LiveSession> {
    return LiveSession.create({
      courseId: data.courseId,
      teacherId: data.teacherId,
      title: data.title,
      description: data.description ?? null,
      accessType: data.accessType,
      publicToken: data.publicToken,
      roomName: data.roomName,
      status: data.status,
      startsAt: data.startsAt,
      endsAt: data.endsAt ?? null,
      capacity: data.capacity,
      startedAt: data.startedAt ?? null,
      endedAt: null,
    })
  }

  async startScheduledSession(id: string): Promise<LiveSession | null> {
    const session = await this.findById(id)
    if (!session) return null
    return session.update({ status: 'live', startedAt: new Date() })
  }

  async cancelSession(id: string): Promise<LiveSession | null> {
    const session = await this.findById(id)
    if (!session) return null
    return session.update({ status: 'cancelled', endedAt: new Date() })
  }

  async endSession(id: string): Promise<LiveSession | null> {
    const session = await this.findById(id)
    if (!session) return null
    return session.update({ status: 'ended', endedAt: new Date() })
  }

  countApprovedAdmissions(liveSessionId: string): Promise<number> {
    return LiveJoinRequest.count({
      where: { liveSessionId, status: 'approved' },
    })
  }

  /** Vérifie si l'apprenant suit au moins un cours de ce prof (Mode 1) */
  async isStudentEnrolledWithTeacher(userId: string, teacherId: string): Promise<boolean> {
    const enrollment = await Enrollment.findOne({
      where: { userId },
      include: [
        {
          model: Course,
          as: 'course',
          where: { teacherId },
          attributes: ['id'],
          required: true,
        },
      ],
    })
    return Boolean(enrollment)
  }

  createJoinRequest(data: {
    liveSessionId: string
    userId: string | null
    guestName: string
    guestEmail?: string | null
    requestToken: string
    status?: LiveRequestStatus
    reviewedAt?: Date | null
  }): Promise<LiveJoinRequest> {
    return LiveJoinRequest.create({
      liveSessionId: data.liveSessionId,
      userId: data.userId,
      guestName: data.guestName,
      guestEmail: data.guestEmail ?? null,
      requestToken: data.requestToken,
      status: data.status ?? 'pending',
      reviewedAt: data.reviewedAt ?? null,
    })
  }

  findJoinRequestByToken(
    liveSessionId: string,
    requestToken: string,
  ): Promise<LiveJoinRequest | null> {
    return LiveJoinRequest.findOne({ where: { liveSessionId, requestToken } })
  }

  findJoinRequestById(requestId: string): Promise<LiveJoinRequest | null> {
    return LiveJoinRequest.findByPk(requestId)
  }

  listJoinRequests(liveSessionId: string): Promise<LiveJoinRequest[]> {
    return LiveJoinRequest.findAll({
      where: { liveSessionId },
      order: [['createdAt', 'ASC']],
    })
  }

  async reviewJoinRequest(
    requestId: string,
    status: Exclude<LiveRequestStatus, 'pending'>,
  ): Promise<LiveJoinRequest | null> {
    const req = await LiveJoinRequest.findByPk(requestId)
    if (!req) return null
    return req.update({ status, reviewedAt: new Date() })
  }

  createMessage(data: {
    liveSessionId: string
    userId: string | null
    senderName: string
    senderRole: string
    content: string
  }): Promise<LiveMessage> {
    return LiveMessage.create(data)
  }

  listMessages(liveSessionId: string, limit = 100): Promise<LiveMessage[]> {
    return LiveMessage.findAll({
      where: { liveSessionId },
      order: [['createdAt', 'ASC']],
      limit,
    })
  }

  createReaction(data: {
    liveSessionId: string
    userId: string | null
    senderName: string
    reactionType: LiveReactionType
  }): Promise<LiveReaction> {
    return LiveReaction.create(data)
  }

  listReactions(liveSessionId: string): Promise<LiveReaction[]> {
    return LiveReaction.findAll({
      where: { liveSessionId },
      order: [['createdAt', 'DESC']],
      limit: 200,
    })
  }

  async upsertRaisedHand(data: {
    liveSessionId: string
    userId: string | null
    participantKey: string
    participantName: string
    isRaised: boolean
  }): Promise<LiveRaisedHand> {
    const existing = await LiveRaisedHand.findOne({
      where: { liveSessionId: data.liveSessionId, participantKey: data.participantKey },
    })
    if (existing) {
      return existing.update({
        participantName: data.participantName,
        isRaised: data.isRaised,
      })
    }
    return LiveRaisedHand.create(data)
  }

  listRaisedHands(liveSessionId: string): Promise<LiveRaisedHand[]> {
    return LiveRaisedHand.findAll({
      where: { liveSessionId, isRaised: true },
      order: [['updatedAt', 'ASC']],
    })
  }
}
