import {
  users,
  entities,
  wasteLogs,
  feasibilityCalculations,
  indianCities,
  wasteFacilities,
  type User,
  type UpsertUser,
  type Entity,
  type InsertEntity,
  type WasteLog,
  type InsertWasteLog,
  type FeasibilityCalculation,
  type InsertFeasibilityCalculation,
  type IndianCity,
  type WasteFacility,
  type InsertWasteFacility,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sum, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Entity operations
  getEntityByUserId(userId: string): Promise<Entity | undefined>;
  createEntity(entity: InsertEntity): Promise<Entity>;
  updateEntity(id: string, entity: Partial<InsertEntity>): Promise<Entity>;
  
  // Waste log operations
  createWasteLog(wasteLog: InsertWasteLog): Promise<WasteLog>;
  getWasteLogsByEntity(entityId: string, limit?: number): Promise<WasteLog[]>;
  getWasteLogStats(entityId: string): Promise<{
    totalWaste: number;
    totalEnergy: number;
    totalCo2Saved: number;
    totalCostSavings: number;
  }>;
  
  // Feasibility calculation operations
  createFeasibilityCalculation(calculation: InsertFeasibilityCalculation): Promise<FeasibilityCalculation>;
  getLatestFeasibilityCalculation(entityId: string): Promise<FeasibilityCalculation | undefined>;
  
  // City operations
  searchCities(query: string): Promise<IndianCity[]>;
  getAllCities(): Promise<IndianCity[]>;
  
  // Facility operations
  getFacilitiesByCity(city: string): Promise<WasteFacility[]>;
  getAllFacilities(): Promise<WasteFacility[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Entity operations
  async getEntityByUserId(userId: string): Promise<Entity | undefined> {
    const [entity] = await db.select().from(entities).where(eq(entities.userId, userId));
    return entity;
  }

  async createEntity(entity: InsertEntity): Promise<Entity> {
    const [newEntity] = await db
      .insert(entities)
      .values(entity)
      .returning();
    return newEntity;
  }

  async updateEntity(id: string, entity: Partial<InsertEntity>): Promise<Entity> {
    const [updatedEntity] = await db
      .update(entities)
      .set({ ...entity, updatedAt: new Date() })
      .where(eq(entities.id, id))
      .returning();
    return updatedEntity;
  }

  // Waste log operations
  async createWasteLog(wasteLog: InsertWasteLog): Promise<WasteLog> {
    // Calculate energy generation, CO2 savings, and cost savings
    const quantity = parseFloat(wasteLog.quantity.toString());
    
    // Energy conversion rates (kWh/ton) based on waste type
    const energyRates = {
      organic: 120,
      agricultural: 100,
      industrial: 150
    };
    
    const energyGenerated = quantity * energyRates[wasteLog.wasteType];
    const co2Saved = energyGenerated * 0.0009; // 0.9 kg CO2 per kWh
    const costSavings = energyGenerated * 6.5; // ₹6.5 per kWh average rate
    
    const [newWasteLog] = await db
      .insert(wasteLogs)
      .values({
        ...wasteLog,
        energyGenerated: energyGenerated.toString(),
        co2Saved: co2Saved.toString(),
        costSavings: costSavings.toString(),
      })
      .returning();
    return newWasteLog;
  }

  async getWasteLogsByEntity(entityId: string, limit = 10): Promise<WasteLog[]> {
    return await db
      .select()
      .from(wasteLogs)
      .where(eq(wasteLogs.entityId, entityId))
      .orderBy(desc(wasteLogs.date))
      .limit(limit);
  }

  async getWasteLogStats(entityId: string): Promise<{
    totalWaste: number;
    totalEnergy: number;
    totalCo2Saved: number;
    totalCostSavings: number;
  }> {
    const [stats] = await db
      .select({
        totalWaste: sum(wasteLogs.quantity),
        totalEnergy: sum(wasteLogs.energyGenerated),
        totalCo2Saved: sum(wasteLogs.co2Saved),
        totalCostSavings: sum(wasteLogs.costSavings),
      })
      .from(wasteLogs)
      .where(eq(wasteLogs.entityId, entityId));

    return {
      totalWaste: parseFloat(stats.totalWaste || '0'),
      totalEnergy: parseFloat(stats.totalEnergy || '0'),
      totalCo2Saved: parseFloat(stats.totalCo2Saved || '0'),
      totalCostSavings: parseFloat(stats.totalCostSavings || '0'),
    };
  }

  // Feasibility calculation operations
  async createFeasibilityCalculation(calculation: InsertFeasibilityCalculation): Promise<FeasibilityCalculation> {
    const [newCalculation] = await db
      .insert(feasibilityCalculations)
      .values(calculation)
      .returning();
    return newCalculation;
  }

  async getLatestFeasibilityCalculation(entityId: string): Promise<FeasibilityCalculation | undefined> {
    const [calculation] = await db
      .select()
      .from(feasibilityCalculations)
      .where(eq(feasibilityCalculations.entityId, entityId))
      .orderBy(desc(feasibilityCalculations.createdAt))
      .limit(1);
    return calculation;
  }

  // City operations
  async searchCities(query: string): Promise<IndianCity[]> {
    return await db
      .select()
      .from(indianCities)
      .where(sql`${indianCities.name} ILIKE ${'%' + query + '%'}`)
      .limit(10);
  }

  async getAllCities(): Promise<IndianCity[]> {
    return await db.select().from(indianCities);
  }

  // Facility operations
  async getFacilitiesByCity(city: string): Promise<WasteFacility[]> {
    return await db
      .select()
      .from(wasteFacilities)
      .where(eq(wasteFacilities.city, city));
  }

  async getAllFacilities(): Promise<WasteFacility[]> {
    return await db.select().from(wasteFacilities);
  }
}

export const storage = new DatabaseStorage();
