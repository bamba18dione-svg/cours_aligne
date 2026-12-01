import { AuthAuditEvent } from '../modules/auth/auth-audit-event.model.js'
import { OneTimeToken } from '../modules/auth/one-time-token.model.js'
import { RefreshToken } from '../modules/auth/refresh-token.model.js'
import { CourseModule } from '../modules/courses/course-module.model.js'
import { Course } from '../modules/courses/course.model.js'
import { Lesson } from '../modules/courses/lesson.model.js'
import { Enrollment } from '../modules/enrollments/enrollment.model.js'
import { LessonProgress } from '../modules/enrollments/lesson-progress.model.js'
import { User } from '../modules/users/user.model.js'
import { sequelize } from './sequelize.js'
import {
  LiveMessage,
  LiveRaisedHand,
  LiveReaction,
} from '../modules/lives/live-interaction.models.js'
import { LiveJoinRequest } from '../modules/lives/live-join-request.model.js'
import { LiveSession } from '../modules/lives/live-session.model.js'

let initialized = false

export function initializeModels(): void {
  if (initialized) return

  User.initModel(sequelize)
  RefreshToken.initModel(sequelize)
  OneTimeToken.initModel(sequelize)
  AuthAuditEvent.initModel(sequelize)
  Course.initModel(sequelize)
  CourseModule.initModel(sequelize)
  Lesson.initModel(sequelize)
  Enrollment.initModel(sequelize)
  LessonProgress.initModel(sequelize)
  LiveSession.initModel(sequelize)
  LiveJoinRequest.initModel(sequelize)
  LiveMessage.initModel(sequelize)
  LiveReaction.initModel(sequelize)
  LiveRaisedHand.initModel(sequelize)

  User.hasMany(Course, { foreignKey: 'teacherId', as: 'courses', onDelete: 'CASCADE' })
  Course.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' })

  Course.hasMany(CourseModule, { foreignKey: 'courseId', as: 'modules', onDelete: 'CASCADE' })
  CourseModule.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })

  CourseModule.hasMany(Lesson, { foreignKey: 'moduleId', as: 'lessons', onDelete: 'CASCADE' })
  Lesson.belongsTo(CourseModule, { foreignKey: 'moduleId', as: 'module' })

  Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })

  User.hasMany(Enrollment, { foreignKey: 'userId', as: 'enrollments', onDelete: 'CASCADE' })
  Enrollment.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  Enrollment.hasMany(LessonProgress, {
    foreignKey: 'enrollmentId',
    as: 'lessonProgresses',
    onDelete: 'CASCADE',
  })
  LessonProgress.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' })

  Lesson.hasMany(LessonProgress, {
    foreignKey: 'lessonId',
    as: 'lessonProgresses',
    onDelete: 'CASCADE',
  })
  LessonProgress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' })

  User.hasMany(RefreshToken, {
    foreignKey: 'userId',
    as: 'refreshTokens',
    onDelete: 'CASCADE',
  })
  RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })
  RefreshToken.belongsTo(RefreshToken, {
    foreignKey: 'replacedById',
    as: 'replacement',
  })

  User.hasMany(OneTimeToken, {
    foreignKey: 'userId',
    as: 'oneTimeTokens',
    onDelete: 'CASCADE',
  })
  OneTimeToken.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  User.hasMany(AuthAuditEvent, {
    foreignKey: 'userId',
    as: 'authAuditEvents',
    onDelete: 'SET NULL',
  })
  AuthAuditEvent.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  Course.hasMany(LiveSession, { foreignKey: 'courseId', as: 'liveSessions', onDelete: 'CASCADE' })
  LiveSession.belongsTo(Course, { foreignKey: 'courseId', as: 'course' })

  User.hasMany(LiveSession, { foreignKey: 'teacherId', as: 'hostedLiveSessions', onDelete: 'CASCADE' })
  LiveSession.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' })

  LiveSession.hasMany(LiveJoinRequest, {
  foreignKey: 'liveSessionId',
  as: 'joinRequests',
  onDelete: 'CASCADE',
  })
  LiveJoinRequest.belongsTo(LiveSession, { foreignKey: 'liveSessionId', as: 'liveSession' })

  User.hasMany(LiveJoinRequest, { foreignKey: 'userId', as: 'liveJoinRequests', onDelete: 'SET NULL' })
  LiveJoinRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' })

  initialized = true
}

export const Models = {
  User,
  RefreshToken,
  OneTimeToken,
  AuthAuditEvent,
  Course,
  CourseModule,
  Lesson,
  Enrollment,
  LessonProgress,
  LiveSession,
  LiveJoinRequest,
  LiveMessage,
  LiveReaction,
  LiveRaisedHand,
}