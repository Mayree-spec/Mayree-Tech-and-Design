import express from 'express';
import { PrismaClient } from '@prisma/client';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// All routes require a valid token and STAFF (or ADMIN) role
router.use(protect, authorizeRoles('STAFF', 'ADMIN'));

// @desc    Get projects assigned to the logged-in staff member
// @route   GET /api/staff/projects
router.get('/projects', async (req, res) => {
  try {
    const whereClause =
      req.user.role === 'ADMIN' ? {} : { staffId: req.user.id };

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        client: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            companyName: true,
          },
        },
        staff: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        updates: {
          include: {
            author: {
              select: { id: true, fullName: true, role: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json(projects);
  } catch (error) {
    console.error('Staff get projects error:', error);
    res.status(500).json({ message: 'Failed to load assigned projects', error: error.message });
  }
});

// @desc    Update stage, post a progress note, or submit deliverable for Admin Review
// @route   POST /api/staff/projects/:id/updates
router.post('/projects/:id/updates', async (req, res) => {
  try {
    const { message, stage, stagingUrl, attachmentUrl, submitForReview } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Please provide a progress update message' });
    }

    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role !== 'ADMIN' && project.staffId !== req.user.id) {
      return res.status(403).json({ message: 'You are not assigned to this project' });
    }

    const [createdUpdate, updatedProject] = await prisma.$transaction([
      prisma.projectUpdate.create({
        data: {
          message: message.trim(),
          stagingUrl: stagingUrl?.trim() || null,
          attachmentUrl: attachmentUrl?.trim() || null,
          isApprovedByAdmin: false,
          projectId: project.id,
          authorId: req.user.id,
        },
        include: {
          author: {
            select: { id: true, fullName: true, role: true },
          },
        },
      }),
      prisma.project.update({
        where: { id: project.id },
        data: {
          ...(stage && stage.trim() ? { stage: stage.trim() } : {}),
          status: submitForReview ? 'ADMIN_REVIEW' : 'IN_PROGRESS',
        },
        include: {
          client: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              companyName: true,
            },
          },
          staff: {
            select: { id: true, fullName: true, email: true },
          },
          updates: {
            include: {
              author: {
                select: { id: true, fullName: true, role: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
    ]);

    res.status(201).json({ update: createdUpdate, project: updatedProject });
  } catch (error) {
    console.error('Staff project update error:', error);
    res.status(500).json({ message: 'Failed to post project update', error: error.message });
  }
});

export default router;