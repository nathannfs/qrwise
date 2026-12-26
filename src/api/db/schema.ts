import { relations } from "drizzle-orm"
import {
	boolean,
	index,
	jsonb,
	pgEnum,
	pgTable,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core"

export const planEnum = pgEnum("plan", ["free", "pro"])

// --- Better Auth ---

export const users = pgTable("users", {
	id: text().primaryKey(),
	name: text().notNull(),
	email: text().notNull().unique(),
	emailVerified: boolean().notNull().default(false),
	image: text(),
	plan: planEnum().notNull().default("free"),
	stripeCustomerId: text(),
	stripeSubscriptionId: text(),
	createdAt: timestamp().notNull().defaultNow(),
	updatedAt: timestamp().notNull().defaultNow(),
})

export const sessions = pgTable("sessions", {
	id: text().primaryKey(),
	userId: text()
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	token: text().notNull().unique(),
	expiresAt: timestamp().notNull(),
	ipAddress: text(),
	userAgent: text(),
	createdAt: timestamp().notNull().defaultNow(),
	updatedAt: timestamp().notNull().defaultNow(),
})

export const accounts = pgTable("accounts", {
	id: text().primaryKey(),
	userId: text()
		.notNull()
		.references(() => users.id, { onDelete: "cascade" }),
	accountId: text().notNull(),
	providerId: text().notNull(),
	accessToken: text(),
	refreshToken: text(),
	accessTokenExpiresAt: timestamp(),
	refreshTokenExpiresAt: timestamp(),
	scope: text(),
	idToken: text(),
	password: text(),
	createdAt: timestamp().notNull().defaultNow(),
	updatedAt: timestamp().notNull().defaultNow(),
})

export const verifications = pgTable("verifications", {
	id: text().primaryKey(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp().notNull(),
	createdAt: timestamp().notNull().defaultNow(),
	updatedAt: timestamp().notNull().defaultNow(),
})

// --- Product ---

export const qrCodes = pgTable(
	"qr_codes",
	{
		id: uuid().primaryKey().defaultRandom(),
		userId: text()
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		name: text().notNull(),
		url: text().notNull(),
		// A dynamic code goes through the redirect, so its destination can change
		// after printing. A static one points straight to the URL and counts nothing.
		isDynamic: boolean().notNull().default(true),
		colors: jsonb().$type<{ foreground: string; background: string }>(),
		createdAt: timestamp().notNull().defaultNow(),
		updatedAt: timestamp().notNull().defaultNow(),
	},
	(table) => [index("qr_codes_user_idx").on(table.userId, table.createdAt)],
)

export const qrCodeClicks = pgTable(
	"qr_code_clicks",
	{
		id: uuid().primaryKey().defaultRandom(),
		qrCodeId: uuid()
			.notNull()
			.references(() => qrCodes.id, { onDelete: "cascade" }),
		// A keyed hash, never the IP: enough to count unique visitors.
		visitorHash: text().notNull(),
		userAgent: text(),
		country: text(),
		clickedAt: timestamp().notNull().defaultNow(),
	},
	(table) => [
		index("qr_code_clicks_code_idx").on(table.qrCodeId, table.clickedAt),
		index("qr_code_clicks_visitor_idx").on(table.qrCodeId, table.visitorHash),
	],
)

export const qrCodesRelations = relations(qrCodes, ({ many, one }) => ({
	clicks: many(qrCodeClicks),
	owner: one(users, { fields: [qrCodes.userId], references: [users.id] }),
}))

export const qrCodeClicksRelations = relations(qrCodeClicks, ({ one }) => ({
	qrCode: one(qrCodes, {
		fields: [qrCodeClicks.qrCodeId],
		references: [qrCodes.id],
	}),
}))
