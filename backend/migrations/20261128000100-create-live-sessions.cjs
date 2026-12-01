'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_sessions', {
      id: { type: Sequelize.UUID, allowNull: false, primaryKey: true },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'courses', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      teacher_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      title: { type: Sequelize.STRING(160), allowNull: false },
      access_type: {
        type: Sequelize.ENUM('enrolled_only', 'public_direct', 'public_waiting_room'),
        allowNull: false,
        defaultValue: 'enrolled_only',
      },
      public_token: { type: Sequelize.STRING(64), allowNull: false, unique: true },
      room_name: { type: Sequelize.STRING(120), allowNull: false },
      status: {
        type: Sequelize.ENUM('live', 'ended'),
        allowNull: false,
        defaultValue: 'live',
      },
      started_at: { type: Sequelize.DATE, allowNull: false },
      ended_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_sessions', ['course_id', 'status'], {
      name: 'live_sessions_course_status_idx',
    })

    await queryInterface.createTable('live_join_requests', {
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
      guest_name: { type: Sequelize.STRING(120), allowNull: false },
      request_token: { type: Sequelize.STRING(64), allowNull: false, unique: true },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending',
      },
      reviewed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    })

    await queryInterface.addIndex('live_join_requests', ['live_session_id', 'status'], {
      name: 'live_join_requests_session_status_idx',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_join_requests')
    await queryInterface.dropTable('live_sessions')
  },
}