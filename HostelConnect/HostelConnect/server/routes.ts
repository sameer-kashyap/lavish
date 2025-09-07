import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertComplaintSchema, insertLaundryRequestSchema, insertPaymentSchema, loginSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";

const JWT_SECRET = process.env.JWT_SECRET || "hostel_dashboard_secret";

// Configure multer for file uploads
const storage_multer = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_multer,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and PDF files are allowed'));
    }
  }
});

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', (req, res, next) => {
    const uploadsPath = path.join(process.cwd(), 'uploads');
    return require('express').static(uploadsPath)(req, res, next);
  });

  // Auth routes
  app.post('/api/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: 'Username already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Registration failed' });
    }
  });

  app.post('/api/login', async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET);
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      res.json({ token, user: userWithoutPassword });
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Login failed' });
    }
  });

  // User routes
  app.get('/api/user/profile', authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch profile' });
    }
  });

  app.put('/api/user/profile', authenticateToken, async (req: any, res) => {
    try {
      const userData = req.body;
      const updatedUser = await storage.updateUser(req.user.userId, userData);
      
      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Update failed' });
    }
  });

  // File upload routes
  app.post('/api/upload/:type', authenticateToken, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const fileUrl = `/uploads/${req.file.filename}`;
      const uploadType = req.params.type;
      
      // Update user record with file URL
      const updateData: any = {};
      switch (uploadType) {
        case 'profile':
          updateData.profilePicture = fileUrl;
          break;
        case 'institute-id':
          updateData.instituteIdCard = fileUrl;
          break;
        case 'valid-id':
          updateData.validIdProof = fileUrl;
          break;
        default:
          return res.status(400).json({ message: 'Invalid upload type' });
      }

      await storage.updateUser(req.user.userId, updateData);
      res.json({ fileUrl });
    } catch (error) {
      res.status(500).json({ message: 'File upload failed' });
    }
  });

  // Room routes
  app.get('/api/rooms', authenticateToken, async (req, res) => {
    try {
      const roomsList = await storage.getAllRooms();
      res.json(roomsList);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch rooms' });
    }
  });

  app.get('/api/room/:id', authenticateToken, async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch room' });
    }
  });

  // Complaint routes
  app.post('/api/complaints', authenticateToken, async (req: any, res) => {
    try {
      const complaintData = insertComplaintSchema.parse({
        ...req.body,
        userId: req.user.userId,
      });
      
      const complaint = await storage.createComplaint(complaintData);
      res.json(complaint);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Failed to create complaint' });
    }
  });

  app.get('/api/complaints', authenticateToken, async (req: any, res) => {
    try {
      const complaints = await storage.getComplaintsByUserId(req.user.userId);
      res.json(complaints);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch complaints' });
    }
  });

  // Laundry routes
  app.post('/api/laundry', authenticateToken, upload.single('clothImage'), async (req: any, res) => {
    try {
      const laundryData = insertLaundryRequestSchema.parse({
        ...req.body,
        userId: req.user.userId,
        clothImage: req.file ? `/uploads/${req.file.filename}` : null,
      });
      
      const laundryRequest = await storage.createLaundryRequest(laundryData);
      res.json(laundryRequest);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Failed to create laundry request' });
    }
  });

  app.get('/api/laundry', authenticateToken, async (req: any, res) => {
    try {
      const laundryRequests = await storage.getLaundryRequestsByUserId(req.user.userId);
      res.json(laundryRequests);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch laundry requests' });
    }
  });

  // Payment routes
  app.post('/api/payments', authenticateToken, upload.single('transactionProof'), async (req: any, res) => {
    try {
      const paymentData = insertPaymentSchema.parse({
        ...req.body,
        userId: req.user.userId,
        transactionProof: req.file ? `/uploads/${req.file.filename}` : null,
      });
      
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Failed to create payment record' });
    }
  });

  app.get('/api/payments', authenticateToken, async (req: any, res) => {
    try {
      const payments = await storage.getPaymentsByUserId(req.user.userId);
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch payments' });
    }
  });

  // Food menu routes
  app.get('/api/food-menu', authenticateToken, async (req, res) => {
    try {
      const menu = await storage.getFoodMenu();
      res.json(menu);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch food menu' });
    }
  });

  app.get('/api/food-menu/today', authenticateToken, async (req, res) => {
    try {
      const todayMenu = await storage.getTodayMenu();
      res.json(todayMenu);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch today\'s menu' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
