const { relations } = require('drizzle-orm')
const { notifications } = require('./notifications')
const { user } = require('./users')
const { organizations } = require('./organization')

const notificationsRelations = relations(notifications, ({ one }) => ({
    recipient: one(user, {
        fields: [notifications.userId],
        references: [user.id],
        relationName: 'notificationRecipient',
    }),
    actor: one(user, {
        fields: [notifications.actorId],
        references: [user.id],
        relationName: 'notificationActor',
    }),
    organization: one(organizations, {
        fields: [notifications.organizationId],
        references: [organizations.id],
    }),
}))

module.exports = {
    notificationsRelations
}
