import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const LIVE_REQUEST_STATUSES = ['pending', 'approved', 'rejected'] as const
export type LiveRequestStatus = (typeof LIVE_REQUEST_STATUSES)[number]

export class LiveJoinRequest extends Model<
  InferAttributes<LiveJoinRequest>,
  InferCreationAttributes<LiveJoinRequest>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare userId: CreationOptional<string | null>
  declare guestName: string
  declare guestEmail: CreationOptional<string | null>
  declare requestToken: string
  declare status: CreationOptional<LiveRequestStatus>
  declare reviewedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveJoinRequest {
    LiveJoinRequest.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        liveSessionId: { type: DataTypes.UUID, allowNull: false, field: 'live_session_id' },
        userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
        guestName: { type: DataTypes.STRING(120), allowNull: false, field: 'guest_name' },
        guestEmail: { type: DataTypes.STRING(190), allowNull: true, field: 'guest_email' },
        requestToken: {
          type: DataTypes.STRING(64),
          allowNull: false,
          unique: true,
          field: 'request_token',
        },
        status: {
          type: DataTypes.ENUM(...LIVE_REQUEST_STATUSES),
          allowNull: false,
          defaultValue: 'pending',
        },
        reviewedAt: { type: DataTypes.DATE, allowNull: true, field: 'reviewed_at' },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'live_join_requests',
        modelName: 'LiveJoinRequest',
        underscored: true,
      },
    )
    return LiveJoinRequest
  }

  toSafeJSON() {
    return {
      id: this.id,
      live_session_id: this.liveSessionId,
      user_id: this.userId ?? null,
      guest_name: this.guestName,
      guest_email: this.guestEmail ?? null,
      status: this.status,
      reviewed_at: this.reviewedAt ?? null,
      created_at: this.createdAt,
    }
  }
}
