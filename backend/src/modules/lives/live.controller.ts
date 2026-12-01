import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import type {
  IssueVideoTokenInput,
  RequestJoinInput,
  ReviewRequestInput,
  ScheduleLiveInput,
  SendMessageInput,
  SendReactionInput,
  StartLiveInput,
  ToggleHandInput,
} from './live.schema.js'
import { LiveService } from './live.service.js'

const service = new LiveService()

export const LiveController = {
  async listForTeacher(request: Request, response: Response) {
    return sendSuccess(response, await service.listTeacherLives(request.auth!.userId))
  },

  async detailForTeacher(request: Request, response: Response) {
    const { liveId } = request.validated?.params as { liveId: string }
    return sendSuccess(response, await service.getTeacherLiveDetail(request.auth!.userId, liveId))
  },

  async schedule(request: Request, response: Response) {
    const input = request.validated?.body as ScheduleLiveInput
    const session = await service.scheduleLive(request.auth!.userId, input)
    return sendSuccess(response, session, 201)
  },

  async start(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const input = request.validated?.body as StartLiveInput
    const session = await service.startLive(request.auth!.userId, courseId, input)
    return sendSuccess(response, session, 201)
  },

  async startScheduled(request: Request, response: Response) {
    const { liveId } = request.validated?.params as { liveId: string }
    const session = await service.startScheduledLive(request.auth!.userId, liveId)
    return sendSuccess(response, session)
  },

  async cancel(request: Request, response: Response) {
    const { liveId } = request.validated?.params as { liveId: string }
    const session = await service.cancelScheduledLive(request.auth!.userId, liveId)
    return sendSuccess(response, session)
  },

  async end(request: Request, response: Response) {
    const { liveId } = request.validated?.params as { liveId: string }
    const session = await service.endLive(request.auth!.userId, liveId)
    return sendSuccess(response, session)
  },

  async activeForCourse(request: Request, response: Response) {
    const { courseId } = request.validated?.params as { courseId: string }
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.getActiveCourseLive(courseId, viewer))
  },

  async getPublic(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.getPublicLive(publicToken, viewer))
  },

  async requestJoin(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const input = (request.validated?.body as RequestJoinInput) ?? {}
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.requestJoin(publicToken, input, viewer), 201)
  },

  async requestStatus(request: Request, response: Response) {
    const { publicToken, requestToken } = request.validated?.params as {
      publicToken: string
      requestToken: string
    }
    return sendSuccess(response, await service.getRequestStatus(publicToken, requestToken))
  },

  async listRequests(request: Request, response: Response) {
    const { liveId } = request.validated?.params as { liveId: string }
    return sendSuccess(response, await service.listJoinRequests(request.auth!.userId, liveId))
  },

  async reviewRequest(request: Request, response: Response) {
    const { liveId, requestId } = request.validated?.params as {
      liveId: string
      requestId: string
    }
    const { decision } = request.validated?.body as ReviewRequestInput
    return sendSuccess(
      response,
      await service.reviewJoinRequest(request.auth!.userId, liveId, requestId, decision),
    )
  },

  async events(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const query = (request.validated?.query as { request_token?: string }) ?? {}
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.getLiveEvents(publicToken, viewer, query.request_token))
  },

  async sendMessage(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const input = request.validated?.body as SendMessageInput
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.sendMessage(publicToken, input, viewer), 201)
  },

  async sendReaction(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const input = request.validated?.body as SendReactionInput
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.sendReaction(publicToken, input, viewer), 201)
  },

  async toggleHand(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const input = request.validated?.body as ToggleHandInput
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.toggleRaisedHand(publicToken, input, viewer))
  },

  async issueVideoToken(request: Request, response: Response) {
    const { publicToken } = request.validated?.params as { publicToken: string }
    const input = (request.validated?.body as IssueVideoTokenInput) ?? {}
    const viewer = request.auth
      ? { userId: request.auth.userId, role: request.auth.role }
      : undefined
    return sendSuccess(response, await service.issueVideoToken(publicToken, input, viewer))
  },
}
