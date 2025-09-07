import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  dateOfBirth: text("date_of_birth"),
  height: text("height"),
  weight: text("weight"),
  bloodGroup: text("blood_group"),
  maritalStatus: text("marital_status"),
  fatherName: text("father_name"),
  motherName: text("mother_name"),
  fatherOccupation: text("father_occupation"),
  guardianMobile: text("guardian_mobile"),
  currentAddress: text("current_address"),
  permanentAddress: text("permanent_address"),
  instituteName: text("institute_name"),
  course: text("course"),
  profilePicture: text("profile_picture"),
  instituteIdCard: text("institute_id_card"),
  validIdProof: text("valid_id_proof"),
  roomId: varchar("room_id").references(() => rooms.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomNumber: text("room_number").notNull().unique(),
  acStatus: boolean("ac_status").default(false),
  monthlyFee: decimal("monthly_fee", { precision: 10, scale: 2 }).notNull(),
  bookingSeat: text("booking_seat"),
  capacity: integer("capacity").default(2),
  occupied: integer("occupied").default(0),
});

export const complaints = pgTable("complaints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  complaint: text("complaint").notNull(),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const laundryRequests = pgTable("laundry_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  clothDetails: text("cloth_details").notNull(),
  clothImage: text("cloth_image"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  pickupDate: timestamp("pickup_date"),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  month: text("month").notNull(),
  year: integer("year").notNull(),
  transactionProof: text("transaction_proof"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const foodMenu = pgTable("food_menu", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  day: text("day").notNull(),
  dayNumber: integer("day_number").notNull(),
  breakfast: text("breakfast").notNull(),
  lunch: text("lunch").notNull(),
  dinner: text("dinner").notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  room: one(rooms, {
    fields: [users.roomId],
    references: [rooms.id],
  }),
  complaints: many(complaints),
  laundryRequests: many(laundryRequests),
  payments: many(payments),
}));

export const roomsRelations = relations(rooms, ({ many }) => ({
  users: many(users),
}));

export const complaintsRelations = relations(complaints, ({ one }) => ({
  user: one(users, {
    fields: [complaints.userId],
    references: [users.id],
  }),
}));

export const laundryRequestsRelations = relations(laundryRequests, ({ one }) => ({
  user: one(users, {
    fields: [laundryRequests.userId],
    references: [users.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, {
    fields: [payments.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const insertLaundryRequestSchema = createInsertSchema(laundryRequests).omit({
  id: true,
  createdAt: true,
  status: true,
  pickupDate: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  status: true,
});

export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Room = typeof rooms.$inferSelect;
export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;
export type LaundryRequest = typeof laundryRequests.$inferSelect;
export type InsertLaundryRequest = z.infer<typeof insertLaundryRequestSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type FoodMenu = typeof foodMenu.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;
