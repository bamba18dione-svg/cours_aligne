'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_messages', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      live_session_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'live_sessions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      sender_name: { type: Sequelize.STRING(120), allowNull: false },
      sender_role: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'guest' },
      content: { type: Sequelize.TEXT, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_messages', ['live_session_id', 'created_at'], {
      name: 'live_messages_session_created_idx',
    })

    await queryInterface.createTable('live_reactions', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      live_session_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'live_sessions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      sender_name: { type: Sequelize.STRING(120), allowNull: false },
      reaction_type: {
        type: Sequelize.ENUM('heart', 'applause', 'understood', 'question', 'slow_down'),
        allowNull: false,
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_reactions', ['live_session_id', 'created_at'], {
      name: 'live_reactions_session_created_idx',
    })

    await queryInterface.createTable('live_raised_hands', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      live_session_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'live_sessions', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      participant_key: { type: Sequelize.STRING(100), allowNull: false },
      participant_name: { type: Sequelize.STRING(120), allowNull: false },
      is_raised: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_raised_hands', ['live_session_id', 'participant_key'], {
      unique: true,
      name: 'live_raised_hands_session_participant_uq',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_raised_hands')
    await queryInterface.dropTable('live_reactions')
    await queryInterface.dropTable('live_messages')
  },
}
