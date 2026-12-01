const { pgTable, uuid, text, timestamp, boolean } = require('drizzle-orm/pg-core');
const { user } = require('./users');
const { organizations } = require('./organization');

const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  actorId: uuid('actor_id')
    .references(() => user.id, { onDelete: 'set null' }),
  organizationId: uuid('org_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  isRead: boolean('is_read').default(false).notNull(),
  message: text('message').notNull(),
  link: text('link'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

module.exports = { notifications };
