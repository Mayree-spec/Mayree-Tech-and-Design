import express from 'express';
import { PrismaClient } from '@prisma/client';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Public: Get all packages
router.get('/', async (req, res) => {
  try {
    const packages = await prisma.servicePackage.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
    res.json(packages);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch packages', error: error.message });
  }
});

// Admin: Create a new package
router.post('/', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { name, tag, features, isFeatured, isComingSoon, displayOrder } = req.body;
    const pkg = await prisma.servicePackage.create({
      data: {
        name,
        tag,
        features: Array.isArray(features) ? features : [],
        isFeatured: Boolean(isFeatured),
        isComingSoon: Boolean(isComingSoon),
        displayOrder: Number(displayOrder) || 0,
      },
    });
    res.status(201).json(pkg);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create package', error: error.message });
  }
});

// Admin: Update package (including toggling "Coming Soon")
router.put('/:id', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    const { name, tag, features, isFeatured, isComingSoon, displayOrder } = req.body;
    const updated = await prisma.servicePackage.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(tag !== undefined && { tag }),
        ...(features !== undefined && { features }),
        ...(isFeatured !== undefined && { isFeatured: Boolean(isFeatured) }),
        ...(isComingSoon !== undefined && { isComingSoon: Boolean(isComingSoon) }),
        ...(displayOrder !== undefined && { displayOrder: Number(displayOrder) }),
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update package', error: error.message });
  }
});

// Admin: Delete any package
router.delete('/:id', protect, authorizeRoles('ADMIN'), async (req, res) => {
  try {
    await prisma.servicePackage.delete({ where: { id: req.params.id } });
    res.json({ message: 'Package deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete package', error: error.message });
  }
});

export default router;