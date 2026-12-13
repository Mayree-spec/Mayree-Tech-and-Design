import express from 'express';
import { PrismaClient } from '@prisma/client';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Public: Get all portfolio items
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const whereClause = category && category !== 'All' ? { category } : {};
    const items = await prisma.portfolioItem.findMany({
      where: whereClause,
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load portfolio items', error: error.message });
  }
});

// Admin: Add new portfolio project
router.post('/', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { title, category, description, coverImage, liveUrl, isFeatured } = req.body;
    const item = await prisma.portfolioItem.create({
      data: {
        title,
        category,
        description,
        coverImage,
        liveUrl: liveUrl || '',
        isFeatured: Boolean(isFeatured),
      },
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create portfolio item', error: error.message });
  }
});

// Admin: Edit existing portfolio project
router.put('/:id', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { title, category, description, coverImage, liveUrl, isFeatured } = req.body;
    const updated = await prisma.portfolioItem.update({
      where: { id: req.params.id },
      data: { title, category, description, coverImage, liveUrl, isFeatured },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update portfolio item', error: error.message });
  }
});

// Admin: Delete any portfolio project
router.delete('/:id', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    await prisma.portfolioItem.delete({ where: { id: req.params.id } });
    res.json({ message: 'Portfolio item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete portfolio item', error: error.message });
  }
});

export default router;