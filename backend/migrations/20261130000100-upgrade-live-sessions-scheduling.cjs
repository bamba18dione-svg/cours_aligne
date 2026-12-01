'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('live_sessions', 'description', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'title',
    })

    await queryInterface.addColumn('live_sessions', 'starts_at', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'status',
    })

    await queryInterface.addColumn('live_sessions', 'ends_at', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'starts_at',
    })

    await queryInterface.addColumn('live_sessions', 'capacity', {
      type: Sequelize.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 30,
      after: 'ends_at',
    })

    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('scheduled', 'live', 'ended', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
    })

    await queryInterface.changeColumn('live_sessions', 'started_at', {
      type: Sequelize.DATE,
      allowNull: true,
    })

    await queryInterface.sequelize.query(
      'UPDATE live_sessions SET starts_at = started_at WHERE starts_at IS NULL',
    )

    await queryInterface.addColumn('live_join_requests', 'guest_email', {
      type: Sequelize.STRING(190),
      allowNull: true,
      after: 'guest_name',
    })
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('live_join_requests', 'guest_email')
    await queryInterface.removeColumn('live_sessions', 'capacity')
    await queryInterface.removeColumn('live_sessions', 'ends_at')
    await queryInterface.removeColumn('live_sessions', 'starts_at')
    await queryInterface.removeColumn('live_sessions', 'description')
    await queryInterface.sequelize.query(
      "UPDATE live_sessions SET status = 'ended' WHERE status IN ('scheduled', 'cancelled')",
    )
    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('live', 'ended'),
      allowNull: false,
      defaultValue: 'live',
    })
    await queryInterface.changeColumn('live_sessions', 'started_at', {
      type: Sequelize.DATE,
      allowNull: false,
    })
  },
}
