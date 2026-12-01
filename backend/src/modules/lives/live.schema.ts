import { z } from 'zod'
import { LIVE_REACTION_TYPES } from './live-interaction.models.js'
import { LIVE_ACCESS_TYPES } from './live-session.model.js'

export const courseLiveParamsSchema = z.object({ courseId: z.string().uuid() })
export const liveIdParamsSchema = z.object({ liveId: z.string().uuid() })
export const publicTokenParamsSchema = z.object({
  publicToken: z.string().trim().min(16).max(64),
})
export const requestStatusParamsSchema = z.object({
  publicToken: z.string().trim().min(16).max(64),
  requestToken: z.string().trim().min(16).max(64),
})
export const reviewRequestParamsSchema = z.object({
  liveId: z.string().uuid(),
  requestId: z.string().uuid(),
})

export const startLiveSchema = z.object({
  title: z.string().trim().min(3, 'Le titre du live doit contenir au moins 3 caractères.').max(160),
  description: z.string().trim().max(5000).optional(),
  access_type: z.enum(LIVE_ACCESS_TYPES),
  capacity: z.coerce.number().int().min(1).max(30).default(30),
  ends_at: z.string().datetime({ offset: true }).optional(),
})

export const scheduleLiveSchema = z
  .object({
    course_id: z.string().uuid('Cours invalide.'),
    title: z
      .string()
      .trim()
      .min(3, 'Le titre de la séance doit contenir au moins 3 caractères.')
      .max(160),
    description: z.string().trim().max(5000).optional(),
    starts_at: z.string().min(1, 'La date de début est obligatoire.'),
    ends_at: z.string().min(1, 'La date de fin est obligatoire.'),
    capacity: z.coerce
      .number()
      .int()
      .min(1, 'Minimum 1 place.')
      .max(30, 'Maximum 30 participants.')
      .default(30),
    access_type: z.enum(LIVE_ACCESS_TYPES).default('enrolled_only'),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.starts_at)
    const end = new Date(data.ends_at)
    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['starts_at'], message: 'Date de début invalide.' })
    }
    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['ends_at'], message: 'Date de fin invalide.' })
    }
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end <= start) {
      ctx.addIssue({
        code: 'custom',
        path: ['ends_at'],
        message: 'La fin de la séance doit être après le début.',
      })
    }
  })

export const requestJoinSchema = z.object({
  guest_name: z
    .string()
    .trim()
    .min(2, 'Votre nom doit contenir au moins 2 caractères.')
    .max(120)
    .optional(),
  guest_email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Adresse email invalide.')
    .max(190)
    .optional(),
})

export const reviewRequestSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
})

export const liveEventsQuerySchema = z.object({
  request_token: z.string().trim().min(16).max(64).optional(),
})

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Le message ne peut pas être vide.')
    .max(1000, 'Le message ne peut pas dépasser 1000 caractères.'),
  sender_name: z.string().trim().min(2).max(120).optional(),
  request_token: z.string().trim().min(16).max(64).optional(),
})

export const sendReactionSchema = z.object({
  type: z.enum(LIVE_REACTION_TYPES),
  sender_name: z.string().trim().min(2).max(120).optional(),
  request_token: z.string().trim().min(16).max(64).optional(),
})

export const toggleHandSchema = z.object({
  is_raised: z.boolean(),
  participant_name: z.string().trim().min(2).max(120).optional(),
  request_token: z.string().trim().min(16).max(64).optional(),
})

export const issueVideoTokenSchema = z.object({
  request_token: z.string().trim().min(16).max(64).optional(),
})

export type StartLiveInput = z.infer<typeof startLiveSchema>
export type ScheduleLiveInput = z.infer<typeof scheduleLiveSchema>
export type RequestJoinInput = z.infer<typeof requestJoinSchema>
export type ReviewRequestInput = z.infer<typeof reviewRequestSchema>
export type SendMessageInput = z.infer<typeof sendMessageSchema>
export type SendReactionInput = z.infer<typeof sendReactionSchema>
export type ToggleHandInput = z.infer<typeof toggleHandSchema>
export type IssueVideoTokenInput = z.infer<typeof issueVideoTokenSchema>
