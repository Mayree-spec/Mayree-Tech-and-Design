import express from 'express';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

const adminOnly = async (req, res, next) => {
  try {
    const userId = req.user && (req.user.id || req.user.userId);
    if (!userId) return res.status(403).json({ message: 'Not authorized' });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user && user.role === 'ADMIN') {
      req.user = user;
      return next();
    }
    return res.status(403).json({ message: 'Not authorized as an admin' });
  } catch (error) {
    return res.status(500).json({ message: 'Authorization check failed' });
  }
};

// Public & Client: Get all active services
router.get('/', async (req, res) => {
  try {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch services' });
  }
});

// Admin: Get all services (including inactive)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const services = await prisma.service.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch all services' });
  }
});

// Admin: Create a new service
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, description, startingFrom, isActive, displayOrder } = req.body;
    const service = await prisma.service.create({
      data: {
        name,
        category: category || 'Web Development',
        description,
        startingFrom,
        isActive: isActive !== undefined ? isActive : true,
        displayOrder: Number(displayOrder) || 0,
      },
    });
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create service' });
  }
});

// Admin: Update a service
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { name, category, description, startingFrom, isActive, displayOrder } = req.body;
    const updated = await prisma.service.update({
      where: { id: req.params.id },
      data: {
        name,
        category,
        description,
        startingFrom,
        isActive,
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : undefined,
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update service' });
  }
});

// Admin: Delete a service
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await prisma.service.delete({ where: { id: req.params.id } });
    res.json({ message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete service' });
  }
});

export default router;