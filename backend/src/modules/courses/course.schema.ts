import { z } from 'zod'
import { COURSE_CATEGORIES, COURSE_LEVELS, type CourseCategory } from './course.model.js'

export const courseIdParamsSchema = z.object({ id: z.string().uuid() })
export const moduleIdParamsSchema = z.object({ moduleId: z.string().uuid() })

const categoryFilterMap: Record<string, CourseCategory> = {
  '1': 'Dev',
  '2': 'Data',
  '3': 'other',
  Dev: 'Dev',
  Data: 'Data',
  other: 'other',
}

export const categoryFilterSchema = z
  .enum(['1', '2', '3', 'Dev', 'Data', 'other'])
  .transform((value) => categoryFilterMap[value]!)

export const listCoursesSchema = z.object({
  page: z.coerce.number().int().min(1, 'La page doit être au minimum 1.').default(1),
  per_page: z.coerce.number().int().min(1).max(50).default(6),
  level: z.enum(COURSE_LEVELS).optional(),
  categorie: categoryFilterSchema.optional(),
  category: categoryFilterSchema.optional(),
  recherche: z.string().trim().max(100).optional(),
  search: z.string().trim().max(100).optional(),
  teacher_id: z.string().uuid().optional(),
  is_published: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
})

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, 'Le titre doit contenir au moins 3 caractères.').max(160),
  description: z
    .string()
    .trim()
    .min(10, 'La description doit contenir au moins 10 caractères.')
    .max(5000),
  level: z.enum(COURSE_LEVELS).default('debutant'),
  category: z.enum(COURSE_CATEGORIES).default('Dev'),
  is_published: z.boolean().default(false),
})

export const updateCourseSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    level: z.enum(COURSE_LEVELS).optional(),
    is_published: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Au moins un champ doit être fourni pour la modification.',
  })

export const createModuleSchema = z.object({
  title: z.string().trim().min(2, 'Le titre du module doit contenir au moins 2 caractères.').max(160),
  description: z.string().trim().max(2000).optional(),
  position: z.coerce.number().int().min(1).default(1),
})

export const createLessonSchema = z.object({
  title: z.string().trim().min(2, 'Le titre de la leçon doit contenir au moins 2 caractères.').max(160),
  content: z.string().trim().min(5, 'Le contenu de la leçon est obligatoire.').max(20000),
  video_url: z.url('URL vidéo invalide.').max(500).optional(),
  duration_minutes: z.coerce.number().int().min(1).max(600).optional(),
  position: z.coerce.number().int().min(1).default(1),
})

export type ListCoursesQuery = z.infer<typeof listCoursesSchema>
export type CreateCourseInput = z.infer<typeof createCourseSchema>
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>
export type CreateModuleInput = z.infer<typeof createModuleSchema>
export type CreateLessonInput = z.infer<typeof createLessonSchema>