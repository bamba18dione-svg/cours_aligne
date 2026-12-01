import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'
import type { Course } from '../courses/course.model.js'
import type { User } from '../users/user.model.js'
import type { LiveJoinRequest } from './live-join-request.model.js'

export const LIVE_ACCESS_TYPES = [
  'enrolled_only',
  'public_direct',
  'public_waiting_room',
] as const
export type LiveAccessType = (typeof LIVE_ACCESS_TYPES)[number]

export const LIVE_STATUSES = ['scheduled', 'live', 'ended', 'cancelled'] as const
export type LiveStatus = (typeof LIVE_STATUSES)[number]

export class LiveSession extends Model<
  InferAttributes<LiveSession>,
  InferCreationAttributes<LiveSession>
> {
  declare id: CreationOptional<string>
  declare courseId: string
  declare teacherId: string
  declare title: string
  declare description: CreationOptional<string | null>
  declare accessType: CreationOptional<LiveAccessType>
  declare publicToken: string
  declare roomName: string
  declare status: CreationOptional<LiveStatus>
  declare startsAt: CreationOptional<Date | null>
  declare endsAt: CreationOptional<Date | null>
  declare capacity: CreationOptional<number>
  declare startedAt: CreationOptional<Date | null>
  declare endedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  declare course?: Course
  declare teacher?: User
  declare joinRequests?: LiveJoinRequest[]

  static initModel(sequelize: Sequelize): typeof LiveSession {
    LiveSession.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        courseId: { type: DataTypes.UUID, allowNull: false, field: 'course_id' },
        teacherId: { type: DataTypes.UUID, allowNull: false, field: 'teacher_id' },
        title: { type: DataTypes.STRING(160), allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        accessType: {
          type: DataTypes.ENUM(...LIVE_ACCESS_TYPES),
          allowNull: false,
          defaultValue: 'enrolled_only',
          field: 'access_type',
        },
        publicToken: {
          type: DataTypes.STRING(64),
          allowNull: false,
          unique: true,
          field: 'public_token',
        },
        roomName: { type: DataTypes.STRING(120), allowNull: false, field: 'room_name' },
        status: {
          type: DataTypes.ENUM(...LIVE_STATUSES),
          allowNull: false,
          defaultValue: 'scheduled',
        },
        startsAt: { type: DataTypes.DATE, allowNull: true, field: 'starts_at' },
        endsAt: { type: DataTypes.DATE, allowNull: true, field: 'ends_at' },
        capacity: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 30,
        },
        startedAt: { type: DataTypes.DATE, allowNull: true, field: 'started_at' },
        endedAt: { type: DataTypes.DATE, allowNull: true, field: 'ended_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'live_sessions', modelName: 'LiveSession', underscored: true },
    )
    return LiveSession
  }

  toSafeJSON(options?: { includeRoom?: boolean; reservedCount?: number }) {
    const reservedCount =
      options?.reservedCount ??
      (this.joinRequests
        ? this.joinRequests.filter((r) => r.status === 'approved').length
        : undefined)

    return {
      id: this.id,
      course_id: this.courseId,
      teacher_id: this.teacherId,
      title: this.title,
      description: this.description ?? null,
      access_type: this.accessType,
      public_token: this.publicToken,
      ...(options?.includeRoom ? { room_name: this.roomName } : {}),
      status: this.status,
      starts_at: this.startsAt ?? null,
      ends_at: this.endsAt ?? null,
      capacity: this.capacity,
      ...(reservedCount !== undefined
        ? {
            reserved_count: reservedCount,
            available_seats: Math.max(0, this.capacity - reservedCount),
          }
        : {}),
      started_at: this.startedAt ?? null,
      ended_at: this.endedAt ?? null,
      ...(this.course
        ? { course: { id: this.course.id, title: this.course.title } }
        : {}),
      ...(this.teacher
        ? { teacher: { id: this.teacher.id, name: this.teacher.name } }
        : {}),
      created_at: this.createdAt,
      updated_at: this.updatedAt,
    }
  }
}
