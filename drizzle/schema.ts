
import { pgTable, pgEnum, uuid, integer, varchar, text, timestamp, boolean, primaryKey, unique, index,check ,uniqueIndex,bigint,jsonb} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ==============================
// ENUMS
// ==============================

export const userVisibilityEnum = pgEnum(
    "user_visibility",
    ["public", "private"]
);

export const projectRoleEnum = pgEnum("project_role", [
    "owner",
    "admin",
    "member"
]);

export const taskStatusEnum = pgEnum("task_status", [
    "todo",
    "in_progress",
    "review",
    "completed"
]);

export const taskPriorityEnum = pgEnum("task_priority", [
    "low",
    "medium",
    "high"
]);

export const notificationTypeEnum = pgEnum("notification_type", [
    "project_invitation",
    "task_assigned",
    "task_updated",
    "message",
    "github_event",
    "system"
]);

export const messageRequestStatusEnum = pgEnum(
    "message_request_status",
    [
        "pending",
        "accepted",
        "rejected",
        "cancelled"
    ]
);

export const messageTypeEnum = pgEnum("message_type", [
    "text",
    "github_push",
    "github_pull_request"
]);


// ==============================
// 1. COLLEGES
// ==============================

export const colleges = pgTable("colleges", {

    id: integer("id")
        .generatedAlwaysAsIdentity()
        .primaryKey(),

    name: varchar("name", { length: 191 }).notNull(),

    state: varchar("state", { length: 100 }).notNull(),

    country: varchar("country", { length: 100 }).notNull(),

}, (t) => [
    unique("college_unique")
        .on(t.name, t.state, t.country)
]);



// ==============================
// 2. USERS
// ==============================

export const users = pgTable("users", {

    id: uuid("id").defaultRandom().primaryKey(),

    name: varchar("name", { length: 100 }),

    email: varchar("email", { length: 255 })
        .notNull()
        .unique(),

    emailVerified: timestamp("email_verified", {
        mode: "date",
        withTimezone: true
    }),

    image: text("image"),

    passwordHash: text("password_hash"),

    collegeId: integer("college_id")
        .references(() => colleges.id, {
            onDelete: "set null"
        }),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

    role: varchar("role", { length: 100 })
        .default("Developer")
        .notNull(),

    linkedinUrl: text("linkedin_url"),

    visibility: userVisibilityEnum("visibility")
        .default("public")
        .notNull(),

}, (t) => [
    index("users_college_idx").on(t.collegeId)
]);


// ==============================
// 3. ACCOUNTS (AUTH.JS)
// ==============================

export const accounts = pgTable("accounts", {

    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, {
            onDelete: "cascade"
        }),

    type: text("type").notNull(),

    provider: text("provider").notNull(),

    providerAccountId: text("provider_account_id")
        .notNull(),

    access_token: text("access_token"),

    refresh_token: text("refresh_token"),

    expires_at: integer("expires_at"),

    token_type: text("token_type"),

    scope: text("scope"),

    id_token: text("id_token"),

    session_state: text("session_state"),

}, (t) => [
    primaryKey({
        columns: [t.provider, t.providerAccountId]
    }),

    index("accounts_user_idx").on(t.userId)
]);


// ==============================
// 4. PROJECTS
// ==============================

export const projects = pgTable("projects", {

    id: uuid("id").defaultRandom().primaryKey(),

    name: varchar("name", { length: 150 }).notNull(),

    description: text("description"),

    repoLink: text("repo_link"),

    createdBy: uuid("created_by")
        .notNull()
        .references(() => users.id, {
            onDelete: "restrict"
        }),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

}, (t) => [
    index("projects_creator_idx").on(t.createdBy)
]);


// ==============================
// 5. PROJECT MEMBERS
// ==============================

export const projectMembers = pgTable("project_members", {

    projectId: uuid("project_id")
        .notNull()
        .references(() => projects.id, {
            onDelete: "cascade"
        }),

    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, {
            onDelete: "cascade"
        }),

    role: projectRoleEnum("role")
        .default("member")
        .notNull(),

    joinedAt: timestamp("joined_at", {
        withTimezone: true
    }).defaultNow().notNull(),

}, (t) => [
    primaryKey({
        columns: [t.projectId, t.userId]
    }),

    index("project_members_user_idx").on(t.userId)
]);


// ==============================
// 6. TASKS
// ==============================

export const tasks = pgTable("tasks", {

    id: uuid("id").defaultRandom().primaryKey(),

    projectId: uuid("project_id")
        .notNull()
        .references(() => projects.id, {
            onDelete: "cascade"
        }),

    title: varchar("title", { length: 200 }).notNull(),

    description: text("description"),

    status: taskStatusEnum("status")
        .default("todo")
        .notNull(),

    priority: taskPriorityEnum("priority")
        .default("medium")
        .notNull(),

    dueDate: timestamp("due_date", {
        withTimezone: true
    }),

    createdBy: uuid("created_by")
        .references(() => users.id, {
            onDelete: "set null"
        }),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

    updatedAt: timestamp("updated_at", {
        withTimezone: true
    })
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),

}, (t) => [
    index("tasks_project_status_idx")
        .on(t.projectId, t.status)
]);


// ==============================
// 7. TASK ASSIGNMENTS
// ==============================

export const taskAssignments = pgTable("task_assignments", {

    taskId: uuid("task_id")
        .notNull()
        .references(() => tasks.id, {
            onDelete: "cascade"
        }),

    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, {
            onDelete: "cascade"
        }),

    assignedAt: timestamp("assigned_at", {
        withTimezone: true
    }).defaultNow().notNull(),

}, (t) => [
    primaryKey({
        columns: [t.taskId, t.userId]
    }),

    index("task_assignments_user_idx").on(t.userId)
]);


/// ==============================
// 8. MESSAGES
// ==============================

export const messages = pgTable("messages", {

    id: uuid("id").defaultRandom().primaryKey(),

    projectId: uuid("project_id")
        .notNull()
        .references(() => projects.id, {
            onDelete: "cascade"
        }),

    senderId: uuid("sender_id")
        .references(() => users.id, {
            onDelete: "set null"
        }),

    type: messageTypeEnum("type")
        .default("text")
        .notNull(),

    content: text("content").notNull(),

    metadata: jsonb("metadata"),

    externalEventId: text("external_event_id"),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

}, (t) => [

    index("messages_project_created_idx")
        .on(t.projectId, t.createdAt, t.id),

    uniqueIndex("messages_external_event_idx")
        .on(t.projectId, t.externalEventId)

]);

// ==============================
// 9. NOTIFICATIONS
// ==============================

export const notifications = pgTable("notifications", {

    id: uuid("id").defaultRandom().primaryKey(),

    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, {
            onDelete: "cascade"
        }),

    type: notificationTypeEnum("type").notNull(),

    message: text("message").notNull(),

    isRead: boolean("is_read")
        .default(false)
        .notNull(),

    createdAt: timestamp("created_at", {
        withTimezone: true
    }).defaultNow().notNull(),

}, (t) => [
    index("notifications_user_read_idx")
        .on(t.userId, t.isRead, t.createdAt)
]);




// ==============================
// MESSAGE REQUESTS
// ==============================

export const messageRequests = pgTable(
    "message_requests",
    {
        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        senderId: uuid("sender_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        receiverId: uuid("receiver_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        status: messageRequestStatusEnum("status")
            .default("pending")
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true
        })
            .defaultNow()
            .notNull(),

        respondedAt: timestamp("responded_at", {
            withTimezone: true
        })
    },

    (table) => [

        // Prevent simultaneous pending requests
        // between the same two users in either direction

        uniqueIndex("message_requests_pending_pair_unique")
            .on(
                sql`LEAST(${table.senderId}, ${table.receiverId})`,
                sql`GREATEST(${table.senderId}, ${table.receiverId})`
            )
            .where(sql`${table.status} = 'pending'`),

        // Prevent self requests

        check(
            "message_requests_no_self",
            sql`${table.senderId} <> ${table.receiverId}`
        ),

        // Incoming requests

        index("message_requests_receiver_idx")
            .on(table.receiverId, table.status),

        // Outgoing requests

        index("message_requests_sender_idx")
            .on(table.senderId, table.status)

    ]
);

// ==============================
// DIRECT CONVERSATIONS
// ==============================

export const directConversations = pgTable(
    "direct_conversations",
    {
        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        userOneId: uuid("user_one_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        userTwoId: uuid("user_two_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        createdAt: timestamp("created_at", {
            withTimezone: true
        })
            .defaultNow()
            .notNull()
    },

    (table) => [

        // Unique combination of two users

        unique("direct_conversations_users_unique")
            .on(table.userOneId, table.userTwoId),

        // Enforce ordering and prevent self conversations

        check(
            "direct_conversations_user_order",
            sql`${table.userOneId} < ${table.userTwoId}`
        ),

        index("direct_conversations_user_two_idx")
            .on(table.userTwoId)

    ]
);



// ==============================
// USER BLOCKS
// ==============================

export const userBlocks = pgTable(
    "user_blocks",
    {
        blockerId: uuid("blocker_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        blockedId: uuid("blocked_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        createdAt: timestamp("created_at", {
            withTimezone: true
        })
            .defaultNow()
            .notNull()
    },

    (table) => [

        // Composite primary key

        primaryKey({
            columns: [
                table.blockerId,
                table.blockedId
            ]
        }),

        // Prevent self blocking

        check(
            "user_blocks_no_self",
            sql`${table.blockerId} <> ${table.blockedId}`
        ),

        index("user_blocks_blocked_idx")
            .on(table.blockedId)

    ]
);

// ==============================
// DIRECT MESSAGES
// ==============================

export const directMessages = pgTable(
    "direct_messages",
    {
        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        conversationId: uuid("conversation_id")
            .notNull()
            .references(() => directConversations.id, {
                onDelete: "cascade"
            }),

        senderId: uuid("sender_id")
            .notNull()
            .references(() => users.id, {
                onDelete: "cascade"
            }),

        content: text("content")
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true
        })
            .defaultNow()
            .notNull(),

        readAt: timestamp("read_at", {
            withTimezone: true
        })
    },

    (table) => [

        // Fetch message history and cursor pagination

        index("direct_messages_conversation_idx")
            .on(
                table.conversationId,
                table.createdAt,
                table.id
            ),

        index("direct_messages_sender_idx")
            .on(table.senderId),

        // Optimize unread message queries

        index("direct_messages_unread_idx")
            .on(table.conversationId, table.senderId)
            .where(sql`${table.readAt} IS NULL`),

        // Prevent empty messages

        check(
            "direct_messages_content_not_empty",
            sql`length(trim(${table.content})) > 0`
        )

    ]
);



export const githubIntegrations = pgTable(
    "github_integrations",
    {
        id: uuid("id")
            .defaultRandom()
            .primaryKey(),

        projectId: uuid("project_id")
            .notNull()
            .unique()
            .references(() => projects.id, {
                onDelete: "cascade"
            }),

        repositoryId: bigint("repository_id", {
            mode: "number"
        }).notNull(),

        webhookSecret: text("webhook_secret")
            .notNull(),

        isActive: boolean("is_active")
            .default(false)
            .notNull(),

        createdAt: timestamp("created_at", {
            withTimezone: true
        }).defaultNow().notNull()
    }
);