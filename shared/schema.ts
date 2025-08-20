import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  real
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Entities table for organizations/companies using BIA
export const entities = pgTable("entities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  type: varchar("type", { enum: ["society", "industrial", "municipality"] }).notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  wasteType: varchar("waste_type", { enum: ["organic", "agricultural", "industrial"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Waste logs table for daily waste entries
export const wasteLogs = pgTable("waste_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityId: varchar("entity_id").notNull().references(() => entities.id),
  wasteType: varchar("waste_type", { enum: ["organic", "agricultural", "industrial"] }).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(), // tons
  city: text("city").notNull(),
  date: timestamp("date").defaultNow(),
  energyGenerated: decimal("energy_generated", { precision: 10, scale: 2 }), // kWh
  co2Saved: decimal("co2_saved", { precision: 10, scale: 2 }), // tons
  costSavings: decimal("cost_savings", { precision: 12, scale: 2 }), // INR
  createdAt: timestamp("created_at").defaultNow(),
});

// Feasibility calculations table
export const feasibilityCalculations = pgTable("feasibility_calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityId: varchar("entity_id").notNull().references(() => entities.id),
  city: text("city").notNull(),
  wasteType: varchar("waste_type", { enum: ["organic", "agricultural", "industrial"] }).notNull(),
  dailyWasteQuantity: decimal("daily_waste_quantity", { precision: 10, scale: 2 }).notNull(),
  growthRate: real("growth_rate").notNull(), // percentage
  energyOutput: decimal("energy_output", { precision: 10, scale: 2 }).notNull(), // kWh/day
  dailyCost: decimal("daily_cost", { precision: 10, scale: 2 }).notNull(), // INR
  setupCost: decimal("setup_cost", { precision: 12, scale: 2 }).notNull(), // INR
  roiPeriod: real("roi_period").notNull(), // years
  annualCo2Savings: decimal("annual_co2_savings", { precision: 10, scale: 2 }).notNull(), // tons
  createdAt: timestamp("created_at").defaultNow(),
});

// Indian cities reference table
export const indianCities = pgTable("indian_cities", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
});

// Waste facilities table for map display
export const wasteFacilities = pgTable("waste_facilities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  facilityType: varchar("facility_type", { enum: ["active", "potential"] }).notNull(),
  wasteTypes: text("waste_types").array().notNull(),
  capacity: decimal("capacity", { precision: 10, scale: 2 }), // tons/day
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  entities: many(entities),
}));

export const entitiesRelations = relations(entities, ({ one, many }) => ({
  user: one(users, {
    fields: [entities.userId],
    references: [users.id],
  }),
  wasteLogs: many(wasteLogs),
  feasibilityCalculations: many(feasibilityCalculations),
}));

export const wasteLogsRelations = relations(wasteLogs, ({ one }) => ({
  entity: one(entities, {
    fields: [wasteLogs.entityId],
    references: [entities.id],
  }),
}));

export const feasibilityCalculationsRelations = relations(feasibilityCalculations, ({ one }) => ({
  entity: one(entities, {
    fields: [feasibilityCalculations.entityId],
    references: [entities.id],
  }),
}));

// Insert schemas
export const insertEntitySchema = createInsertSchema(entities).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWasteLogSchema = createInsertSchema(wasteLogs).omit({
  id: true,
  createdAt: true,
});

export const insertFeasibilityCalculationSchema = createInsertSchema(feasibilityCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertWasteFacilitySchema = createInsertSchema(wasteFacilities).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Entity = typeof entities.$inferSelect;
export type InsertEntity = z.infer<typeof insertEntitySchema>;
export type WasteLog = typeof wasteLogs.$inferSelect;
export type InsertWasteLog = z.infer<typeof insertWasteLogSchema>;
export type FeasibilityCalculation = typeof feasibilityCalculations.$inferSelect;
export type InsertFeasibilityCalculation = z.infer<typeof insertFeasibilityCalculationSchema>;
export type IndianCity = typeof indianCities.$inferSelect;
export type WasteFacility = typeof wasteFacilities.$inferSelect;
export type InsertWasteFacility = z.infer<typeof insertWasteFacilitySchema>;
