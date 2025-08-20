import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertEntitySchema, 
  insertWasteLogSchema, 
  insertFeasibilityCalculationSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Entity routes
  app.get('/api/entity', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entity = await storage.getEntityByUserId(userId);
      res.json(entity);
    } catch (error) {
      console.error("Error fetching entity:", error);
      res.status(500).json({ message: "Failed to fetch entity" });
    }
  });

  app.post('/api/entity', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const entityData = insertEntitySchema.parse({ ...req.body, userId });
      const entity = await storage.createEntity(entityData);
      res.json(entity);
    } catch (error) {
      console.error("Error creating entity:", error);
      res.status(400).json({ message: "Failed to create entity" });
    }
  });

  // Waste log routes
  app.post('/api/waste-logs', isAuthenticated, async (req: any, res) => {
    try {
      const wasteLogData = insertWasteLogSchema.parse(req.body);
      const wasteLog = await storage.createWasteLog(wasteLogData);
      res.json(wasteLog);
    } catch (error) {
      console.error("Error creating waste log:", error);
      res.status(400).json({ message: "Failed to create waste log" });
    }
  });

  app.get('/api/waste-logs/:entityId', isAuthenticated, async (req, res) => {
    try {
      const { entityId } = req.params;
      const { limit } = req.query;
      const wasteLogs = await storage.getWasteLogsByEntity(
        entityId, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json(wasteLogs);
    } catch (error) {
      console.error("Error fetching waste logs:", error);
      res.status(500).json({ message: "Failed to fetch waste logs" });
    }
  });

  app.get('/api/waste-logs/:entityId/stats', isAuthenticated, async (req, res) => {
    try {
      const { entityId } = req.params;
      const stats = await storage.getWasteLogStats(entityId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching waste log stats:", error);
      res.status(500).json({ message: "Failed to fetch waste log stats" });
    }
  });

  // Feasibility calculation routes
  app.post('/api/feasibility-calculations', isAuthenticated, async (req: any, res) => {
    try {
      const calculationData = insertFeasibilityCalculationSchema.parse(req.body);
      
      // Calculate feasibility metrics
      const quantity = parseFloat(calculationData.dailyWasteQuantity.toString());
      const growthRate = calculationData.growthRate;
      
      // Energy conversion rates based on waste type
      const energyRates = { organic: 120, agricultural: 100, industrial: 150 };
      const costPerTon = { organic: 600, agricultural: 500, industrial: 800 };
      const setupCostRange = { min: 15000000, max: 35000000 }; // ₹1.5-3.5 Cr
      
      const energyOutput = quantity * energyRates[calculationData.wasteType];
      const dailyCost = quantity * costPerTon[calculationData.wasteType];
      const setupCost = (setupCostRange.min + setupCostRange.max) / 2;
      const annualRevenue = energyOutput * 365 * 6.5; // ₹6.5 per kWh
      const roiPeriod = setupCost / annualRevenue;
      const annualCo2Savings = energyOutput * 365 * 0.0009;
      
      const enrichedData = {
        ...calculationData,
        energyOutput: energyOutput.toString(),
        dailyCost: dailyCost.toString(),
        setupCost: setupCost.toString(),
        roiPeriod,
        annualCo2Savings: annualCo2Savings.toString(),
      };
      
      const calculation = await storage.createFeasibilityCalculation(enrichedData);
      res.json(calculation);
    } catch (error) {
      console.error("Error creating feasibility calculation:", error);
      res.status(400).json({ message: "Failed to create feasibility calculation" });
    }
  });

  app.get('/api/feasibility-calculations/:entityId/latest', isAuthenticated, async (req, res) => {
    try {
      const { entityId } = req.params;
      const calculation = await storage.getLatestFeasibilityCalculation(entityId);
      res.json(calculation);
    } catch (error) {
      console.error("Error fetching feasibility calculation:", error);
      res.status(500).json({ message: "Failed to fetch feasibility calculation" });
    }
  });

  // City routes
  app.get('/api/cities/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: "Query parameter 'q' is required" });
      }
      const cities = await storage.searchCities(q);
      res.json(cities);
    } catch (error) {
      console.error("Error searching cities:", error);
      res.status(500).json({ message: "Failed to search cities" });
    }
  });

  app.get('/api/cities', async (req, res) => {
    try {
      const cities = await storage.getAllCities();
      res.json(cities);
    } catch (error) {
      console.error("Error fetching cities:", error);
      res.status(500).json({ message: "Failed to fetch cities" });
    }
  });

  // Facility routes
  app.get('/api/facilities', async (req, res) => {
    try {
      const { city } = req.query;
      let facilities;
      
      if (city) {
        facilities = await storage.getFacilitiesByCity(city as string);
      } else {
        facilities = await storage.getAllFacilities();
      }
      
      res.json(facilities);
    } catch (error) {
      console.error("Error fetching facilities:", error);
      res.status(500).json({ message: "Failed to fetch facilities" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
