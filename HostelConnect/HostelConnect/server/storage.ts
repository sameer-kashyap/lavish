import { 
  users, 
  rooms, 
  complaints, 
  laundryRequests, 
  payments, 
  foodMenu,
  type User, 
  type InsertUser,
  type Room,
  type Complaint,
  type InsertComplaint,
  type LaundryRequest,
  type InsertLaundryRequest,
  type Payment,
  type InsertPayment,
  type FoodMenu
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  
  // Room operations
  getRoom(id: string): Promise<Room | undefined>;
  getRoomByNumber(roomNumber: string): Promise<Room | undefined>;
  getAllRooms(): Promise<Room[]>;
  
  // Complaint operations
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  getComplaintsByUserId(userId: string): Promise<Complaint[]>;
  updateComplaintStatus(id: string, status: string): Promise<Complaint | undefined>;
  
  // Laundry operations
  createLaundryRequest(request: InsertLaundryRequest): Promise<LaundryRequest>;
  getLaundryRequestsByUserId(userId: string): Promise<LaundryRequest[]>;
  updateLaundryStatus(id: string, status: string, pickupDate?: Date): Promise<LaundryRequest | undefined>;
  
  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentsByUserId(userId: string): Promise<Payment[]>;
  updatePaymentStatus(id: string, status: string): Promise<Payment | undefined>;
  
  // Food menu operations
  getFoodMenu(): Promise<FoodMenu[]>;
  getTodayMenu(): Promise<FoodMenu | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Room operations
  async getRoom(id: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room || undefined;
  }

  async getRoomByNumber(roomNumber: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.roomNumber, roomNumber));
    return room || undefined;
  }

  async getAllRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  // Complaint operations
  async createComplaint(complaint: InsertComplaint): Promise<Complaint> {
    const [newComplaint] = await db
      .insert(complaints)
      .values(complaint)
      .returning();
    return newComplaint;
  }

  async getComplaintsByUserId(userId: string): Promise<Complaint[]> {
    return await db.select().from(complaints).where(eq(complaints.userId, userId));
  }

  async updateComplaintStatus(id: string, status: string): Promise<Complaint | undefined> {
    const [complaint] = await db
      .update(complaints)
      .set({ status })
      .where(eq(complaints.id, id))
      .returning();
    return complaint || undefined;
  }

  // Laundry operations
  async createLaundryRequest(request: InsertLaundryRequest): Promise<LaundryRequest> {
    const [laundryRequest] = await db
      .insert(laundryRequests)
      .values(request)
      .returning();
    return laundryRequest;
  }

  async getLaundryRequestsByUserId(userId: string): Promise<LaundryRequest[]> {
    return await db.select().from(laundryRequests).where(eq(laundryRequests.userId, userId));
  }

  async updateLaundryStatus(id: string, status: string, pickupDate?: Date): Promise<LaundryRequest | undefined> {
    const [request] = await db
      .update(laundryRequests)
      .set({ status, pickupDate })
      .where(eq(laundryRequests.id, id))
      .returning();
    return request || undefined;
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db
      .insert(payments)
      .values(payment)
      .returning();
    return newPayment;
  }

  async getPaymentsByUserId(userId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.userId, userId));
  }

  async updatePaymentStatus(id: string, status: string): Promise<Payment | undefined> {
    const [payment] = await db
      .update(payments)
      .set({ status })
      .where(eq(payments.id, id))
      .returning();
    return payment || undefined;
  }

  // Food menu operations
  async getFoodMenu(): Promise<FoodMenu[]> {
    return await db.select().from(foodMenu);
  }

  async getTodayMenu(): Promise<FoodMenu | undefined> {
    const today = new Date().getDay();
    const [menu] = await db.select().from(foodMenu).where(eq(foodMenu.dayNumber, today));
    return menu || undefined;
  }
}

export const storage = new DatabaseStorage();
