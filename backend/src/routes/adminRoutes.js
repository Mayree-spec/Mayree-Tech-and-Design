import express from 'express';
import bcrypt from 'bcryptjs';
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
    console.error('Admin middleware error:', error);
    return res.status(500).json({ message: 'Authorization check failed' });
  }
};

// Apply Admin protection to all routes in this file
router.use(protect, adminOnly);

// @desc    Get Admin Dashboard Summary + Projects + Users
// @route   GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const [projects, users, portfolioCount, packageCount] = await Promise.all([
      prisma.project.findMany({
        include: {
          client: { select: { id: true, fullName: true, companyName: true, email: true } },
          staff: { select: { id: true, fullName: true, email: true } },
          updates: {
            include: {
              author: { select: { id: true, fullName: true, role: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.findMany({
        select: {
          id: true,
          fullName: true,
          email: true,
          companyName: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.portfolioItem.count(),
      prisma.servicePackage.count(),
    ]);

    res.json({
      stats: {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status === 'IN_PROGRESS').length,
        totalClients: users.filter((u) => u.role === 'CLIENT').length,
        totalStaff: users.filter((u) => u.role === 'STAFF').length,
        portfolioCount,
        packageCount,
      },
      projects,
      users,
    });
  } catch (error) {
    console.error('CRITICAL ADMIN OVERVIEW ERROR:', error);
    res.status(500).json({ message: 'Failed to load admin overview', error: error.message });
  }
});

// @desc    Assign staff, update project status, stage, paymentStatus, or finalDeliverableUrl
// @route   PUT /api/admin/projects/:id
router.put('/projects/:id', async (req, res) => {
  try {
    const {
      status,
      assignedStaffId,
      staffId,
      stage,
      paymentStatus,
      finalDeliverableUrl,
    } = req.body;
    const targetStaffId = staffId !== undefined ? staffId : assignedStaffId;

    const updated = await prisma.project.update({
      where: { id: req.params.id },
      data: {
        ...(status !== undefined && { status }),
        ...(targetStaffId !== undefined && { staffId: targetStaffId || null }),
        ...(stage !== undefined && { stage }),
        ...(paymentStatus !== undefined && { paymentStatus }),
        ...(finalDeliverableUrl !== undefined && {
          finalDeliverableUrl: finalDeliverableUrl ? finalDeliverableUrl.trim() : null,
        }),
      },
      include: {
        client: { select: { id: true, fullName: true, companyName: true, email: true } },
        staff: { select: { id: true, fullName: true, email: true } },
        updates: {
          include: {
            author: { select: { id: true, fullName: true, role: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    res.json(updated);
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Failed to update project', error: error.message });
  }
});

// @desc    Create a new Staff (or Admin) account
// @route   POST /api/admin/staff
router.post('/staff', async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        role: role === 'ADMIN' ? 'ADMIN' : 'STAFF',
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create staff account', error: error.message });
  }
});

// @desc    Delete a Staff (or Client) account
// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const targetUserId = req.params.id;

    // Prevent admin from deleting their own account
    if (targetUserId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    // Unassign staff member from any projects before deleting
    await prisma.project.updateMany({
      where: { staffId: targetUserId },
      data: { staffId: null },
    });

    await prisma.user.delete({
      where: { id: targetUserId },
    });

    res.json({ message: 'User account deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user account', error: error.message });
  }
});

// @desc    Approve a staff progress update / deliverable submission
// @route   PUT /api/admin/updates/:updateId/approve
router.put('/updates/:updateId/approve', async (req, res) => {
  try {
    const updatedNote = await prisma.projectUpdate.update({
      where: { id: req.params.updateId },
      data: { isApprovedByAdmin: true },
      include: {
        author: { select: { id: true, fullName: true, role: true } },
      },
    });
    res.json(updatedNote);
  } catch (error) {
    console.error('Approve update error:', error);
    res.status(500).json({ message: 'Failed to approve update', error: error.message });
  }
});

// @desc    Review & decide on a staff deliverable submission (move to CLIENT_REVIEW or COMPLETED)
// @route   PUT /api/admin/projects/:id/review
router.put('/projects/:id/review', async (req, res) => {
  try {
    const { decision, finalDeliverableUrl, stage, adminNote } = req.body;
    // decision: 'APPROVE_FOR_CLIENT' -> CLIENT_REVIEW | 'COMPLETE' -> COMPLETED | 'REQUEST_CHANGES' -> IN_PROGRESS

    let nextStatus = 'CLIENT_REVIEW';
    if (decision === 'COMPLETE') nextStatus = 'COMPLETED';
    if (decision === 'REQUEST_CHANGES') nextStatus = 'IN_PROGRESS';

    const updatedProject = await prisma.$transaction(async (tx) => {
      if (adminNote && adminNote.trim()) {
        await tx.projectUpdate.create({
          data: {
            message: adminNote.trim(),
            isApprovedByAdmin: true,
            projectId: req.params.id,
            authorId: req.user.id,
          },
        });
      }

      return tx.project.update({
        where: { id: req.params.id },
        data: {
          status: nextStatus,
          ...(stage ? { stage } : {}),
          ...(finalDeliverableUrl !== undefined
            ? { finalDeliverableUrl: finalDeliverableUrl.trim() || null }
            : {}),
        },
        include: {
          client: { select: { id: true, fullName: true, companyName: true, email: true } },
          staff: { select: { id: true, fullName: true, email: true } },
          updates: {
            include: {
              author: { select: { id: true, fullName: true, role: true } },
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      });
    });

    res.json(updatedProject);
  } catch (error) {
    console.error('Project review error:', error);
    res.status(500).json({ message: 'Failed to process review decision', error: error.message });
  }
});

export default router;