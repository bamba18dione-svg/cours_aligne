import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const LIVE_REACTION_TYPES = [
  'heart',
  'applause',
  'understood',
  'question',
  'slow_down',
] as const
export type LiveReactionType = (typeof LIVE_REACTION_TYPES)[number]

export class LiveMessage extends Model<
  InferAttributes<LiveMessage>,
  InferCreationAttributes<LiveMessage>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare userId: CreationOptional<string | null>
  declare senderName: string
  declare senderRole: CreationOptional<string>
  declare content: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveMessage {
    LiveMessage.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        liveSessionId: { type: DataTypes.UUID, allowNull: false, field: 'live_session_id' },
        userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
        senderName: { type: DataTypes.STRING(120), allowNull: false, field: 'sender_name' },
        senderRole: {
          type: DataTypes.STRING(30),
          allowNull: false,
          defaultValue: 'guest',
          field: 'sender_role',
        },
        content: { type: DataTypes.TEXT, allowNull: false },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'live_messages', modelName: 'LiveMessage', underscored: true },
    )
    return LiveMessage
  }

  toSafeJSON() {
    return {
      id: this.id,
      sender_name: this.senderName,
      sender_role: this.senderRole,
      content: this.content,
      created_at: this.createdAt,
    }
  }
}

export class LiveReaction extends Model<
  InferAttributes<LiveReaction>,
  InferCreationAttributes<LiveReaction>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare userId: CreationOptional<string | null>
  declare senderName: string
  declare reactionType: LiveReactionType
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveReaction {
    LiveReaction.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        liveSessionId: { type: DataTypes.UUID, allowNull: false, field: 'live_session_id' },
        userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
        senderName: { type: DataTypes.STRING(120), allowNull: false, field: 'sender_name' },
        reactionType: {
          type: DataTypes.ENUM(...LIVE_REACTION_TYPES),
          allowNull: false,
          field: 'reaction_type',
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      { sequelize, tableName: 'live_reactions', modelName: 'LiveReaction', underscored: true },
    )
    return LiveReaction
  }

  toSafeJSON() {
    return {
      id: this.id,
      sender_name: this.senderName,
      type: this.reactionType,
      created_at: this.createdAt,
    }
  }
}

export class LiveRaisedHand extends Model<
  InferAttributes<LiveRaisedHand>,
  InferCreationAttributes<LiveRaisedHand>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare userId: CreationOptional<string | null>
  declare participantKey: string
  declare participantName: string
  declare isRaised: CreationOptional<boolean>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveRaisedHand {
    LiveRaisedHand.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        liveSessionId: { type: DataTypes.UUID, allowNull: false, field: 'live_session_id' },
        userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
        participantKey: { type: DataTypes.STRING(100), allowNull: false, field: 'participant_key' },
        participantName: {
          type: DataTypes.STRING(120),
          allowNull: false,
          field: 'participant_name',
        },
        isRaised: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          field: 'is_raised',
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at' },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at' },
      },
      {
        sequelize,
        tableName: 'live_raised_hands',
        modelName: 'LiveRaisedHand',
        underscored: true,
      },
    )
    return LiveRaisedHand
  }

  toSafeJSON() {
    return {
      id: this.id,
      participant_key: this.participantKey,
      participant_name: this.participantName,
      is_raised: this.isRaised,
      updated_at: this.updatedAt,
    }
  }
}
