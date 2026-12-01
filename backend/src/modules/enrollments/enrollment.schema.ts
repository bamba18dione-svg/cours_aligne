import { z } from 'zod'

export const courseEnrollmentParamsSchema = z.object({
  courseId: z.string().uuid(),
})

export const lessonProgressParamsSchema = z.object({
  enrollmentId: z.string().uuid(),
  lessonId: z.string().uuid(),
})

export const enrollLearnerSchema = z.object({
  user_id: z.string().uuid('Identifiant utilisateur UUID invalide.'),
})

export const updateLessonProgressSchema = z.object({
  is_completed: z.boolean().default(true),
})

export type EnrollLearnerInput = z.infer<typeof enrollLearnerSchema>
export type UpdateLessonProgressInput = z.infer<typeof updateLessonProgressSchema>