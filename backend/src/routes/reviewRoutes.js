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

// Public Homepage: Fetch only Admin-approved reviews
router.get('/approved', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch approved reviews' });
  }
});

// Client Portal: Submit a review
router.post('/', protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { rating, comment } = req.body;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ message: 'Client account not found' });
    }

    const review = await prisma.review.create({
      data: {
        clientId: user.id,
        clientName: user.fullName,
        companyName: user.companyName || null,
        rating: Number(rating) || 5,
        comment,
        isApproved: false,
      },
    });
    res.status(201).json(review);
  } catch (error) {
    console.error('Submit review error:', error);
    res.status(500).json({ message: 'Failed to submit review', error: error.message });
  }
});

// Admin Portal: Get all reviews (pending & published)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Admin Portal: Approve or unpublish a review on Homepage
router.patch('/:id/toggle-publish', protect, adminOnly, async (req, res) => {
  try {
    const existing = await prisma.review.findUnique({ where: { id: req.params.id } });
    const updated = await prisma.review.update({
      where: { id: req.params.id },
      data: { isApproved: !existing.isApproved },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update review visibility' });
  }
});

// Admin Portal: Delete a review permanently
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await prisma.review.delete({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete review' });
  }
});

export default router;