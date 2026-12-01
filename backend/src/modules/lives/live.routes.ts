import { Router } from 'express'
import {
  authenticate,
  authorize,
  optionalAuthenticate,
} from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { LiveController } from './live.controller.js'
import {
  courseLiveParamsSchema,
  issueVideoTokenSchema,
  liveEventsQuerySchema,
  liveIdParamsSchema,
  publicTokenParamsSchema,
  requestJoinSchema,
  requestStatusParamsSchema,
  reviewRequestParamsSchema,
  reviewRequestSchema,
  scheduleLiveSchema,
  sendMessageSchema,
  sendReactionSchema,
  startLiveSchema,
  toggleHandSchema,
} from './live.schema.js'

export const liveRouter = Router()

// Espace Formateur : calendrier, programmation et pilotage des directs
liveRouter.get(
  '/teacher/lives',
  authenticate,
  authorize('teacher'),
  asyncHandler(LiveController.listForTeacher),
)

liveRouter.post(
  '/teacher/lives',
  authenticate,
  authorize('teacher'),
  validateBody(scheduleLiveSchema),
  asyncHandler(LiveController.schedule),
)

liveRouter.get(
  '/teacher/lives/:liveId',
  authenticate,
  authorize('teacher'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.detailForTeacher),
)

// Seul un prof (teacher) peut démarrer un live instantané sur son cours
liveRouter.post(
  '/courses/:courseId/live/start',
  authenticate,
  authorize('teacher'),
  validateParams(courseLiveParamsSchema),
  validateBody(startLiveSchema),
  asyncHandler(LiveController.start),
)

// Vérifier si un live est en cours ou programmé sur un cours
liveRouter.get(
  '/courses/:courseId/live',
  optionalAuthenticate,
  validateParams(courseLiveParamsSchema),
  asyncHandler(LiveController.activeForCourse),
)

// Accéder à un live via son lien public (gère les 3 modes + capacité + entrée libre)
liveRouter.get(
  '/lives/public/:publicToken',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  asyncHandler(LiveController.getPublic),
)

// Demander à entrer (Entrée libre Nom+Email ou Salle d'attente)
liveRouter.post(
  '/lives/public/:publicToken/request-join',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateBody(requestJoinSchema),
  asyncHandler(LiveController.requestJoin),
)

// Vérifier le statut d'une demande en salle d'attente (pending / approved / rejected)
liveRouter.get(
  '/lives/public/:publicToken/request-status/:requestToken',
  validateParams(requestStatusParamsSchema),
  asyncHandler(LiveController.requestStatus),
)

// Actions réservées au prof propriétaire : démarrer programmé, annuler, terminer, demandes
liveRouter.post(
  '/lives/:liveId/start',
  authenticate,
  authorize('teacher'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.startScheduled),
)

liveRouter.post(
  '/lives/:liveId/cancel',
  authenticate,
  authorize('teacher'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.cancel),
)

liveRouter.post(
  '/lives/:liveId/end',
  authenticate,
  authorize('teacher'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.end),
)

liveRouter.get(
  '/lives/:liveId/requests',
  authenticate,
  authorize('teacher'),
  validateParams(liveIdParamsSchema),
  asyncHandler(LiveController.listRequests),
)

liveRouter.patch(
  '/lives/:liveId/requests/:requestId',
  authenticate,
  authorize('teacher'),
  validateParams(reviewRequestParamsSchema),
  validateBody(reviewRequestSchema),
  asyncHandler(LiveController.reviewRequest),
)

// Priorité 2 : Chat, Réactions pédagogiques, Main levée & Polling unifié
liveRouter.get(
  '/lives/public/:publicToken/events',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateQuery(liveEventsQuerySchema),
  asyncHandler(LiveController.events),
)

liveRouter.post(
  '/lives/public/:publicToken/messages',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateBody(sendMessageSchema),
  asyncHandler(LiveController.sendMessage),
)

liveRouter.post(
  '/lives/public/:publicToken/reactions',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateBody(sendReactionSchema),
  asyncHandler(LiveController.sendReaction),
)

liveRouter.post(
  '/lives/public/:publicToken/hand',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateBody(toggleHandSchema),
  asyncHandler(LiveController.toggleHand),
)

// Priorité 3 : Délivrance du jeton vidéo LiveKit signé (ou bascule Jitsi)
liveRouter.post(
  '/lives/public/:publicToken/token',
  optionalAuthenticate,
  validateParams(publicTokenParamsSchema),
  validateBody(issueVideoTokenSchema),
  asyncHandler(LiveController.issueVideoToken),
)
