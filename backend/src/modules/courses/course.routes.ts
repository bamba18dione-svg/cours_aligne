import { Router } from 'express'
import {
  authenticate,
  authorize,
  optionalAuthenticate,
  requireVerifiedEmail,
} from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { CourseController } from './course.controller.js'
import {
  courseIdParamsSchema,
  createCourseSchema,
  createLessonSchema,
  createModuleSchema,
  listCoursesSchema,
  moduleIdParamsSchema,
  updateCourseSchema,
} from './course.schema.js'

export const courseRouter = Router()

courseRouter.get(
  '/',
  optionalAuthenticate,
  validateQuery(listCoursesSchema),
  asyncHandler(CourseController.index),
)

courseRouter.get(
  '/:id',
  authenticate,
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.show),
)

courseRouter.post(
  '/',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateBody(createCourseSchema),
  asyncHandler(CourseController.create),
)

courseRouter.patch(
  '/:id',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  validateBody(updateCourseSchema),
  asyncHandler(CourseController.update),
)

courseRouter.delete(
  '/:id',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.remove),
)

courseRouter.post(
  '/:id/publish',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  asyncHandler(CourseController.publish),
)

courseRouter.post(
  '/:id/modules',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(courseIdParamsSchema),
  validateBody(createModuleSchema),
  asyncHandler(CourseController.addModule),
)

courseRouter.post(
  '/modules/:moduleId/lessons',
  authenticate,
  requireVerifiedEmail,
  authorize('admin', 'teacher'),
  validateParams(moduleIdParamsSchema),
  validateBody(createLessonSchema),
  asyncHandler(CourseController.addLesson),
)


