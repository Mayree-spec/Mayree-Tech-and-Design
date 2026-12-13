import express from 'express';
import { PrismaClient } from '@prisma/client';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
const prisma = new PrismaClient();

// Client Portal: Get client's projects and retention status (with payment-gated deliverables)
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const client = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        companyName: true,
        wantsToContinue: true,
        clientProjects: {
          include: {
            updates: {
              where: { isApprovedByAdmin: true },
              orderBy: { createdAt: 'desc' },
            },
            maintenancePlan: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!client) {
      return res.status(404).json({ message: 'Client account not found' });
    }

    const sanitizedProjects = client.clientProjects.map((proj) => {
      const isPaid = proj.paymentStatus === 'PAID';
      const hasAttachmentInUpdates = (proj.updates || []).some((u) => Boolean(u.attachmentUrl));
      const hasLockedDeliverable =
        !isPaid && Boolean(proj.finalDeliverableUrl || hasAttachmentInUpdates);

      return {
        ...proj,
        finalDeliverableUrl: isPaid ? proj.finalDeliverableUrl : null,
        hasLockedDeliverable,
        updates: (proj.updates || []).map((u) => ({
          ...u,
          attachmentUrl: isPaid ? u.attachmentUrl : null,
        })),
      };
    });

    res.json({
      ...client,
      clientProjects: sanitizedProjects,
    });
  } catch (error) {
    console.error('Client dashboard error:', error);
    res.status(500).json({ message: 'Failed to load client dashboard', error: error.message });
  }
});

// Client Portal: Request a new project (choosing from Core Services OR Special Packages)
router.post('/projects', protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { title, serviceType, brief, budget, referenceFiles } = req.body;
    const project = await prisma.project.create({
      data: {
        title,
        serviceType,
        brief,
        budget: budget ? parseFloat(budget) : null,
        referenceFiles: referenceFiles || [],
        clientId: userId,
      },
    });
    res.status(201).json(project);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Failed to submit project request', error: error.message });
  }
});

// Feature 1: Post-Delivery Retention Decision ("Do you want to keep working with us?")
router.post('/retention-decision', protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { keepWorking } = req.body;

    if (keepWorking === true) {
      await prisma.user.update({
        where: { id: userId },
        data: { wantsToContinue: true },
      });
      return res.json({
        retained: true,
        message: 'Thank you! Your account and project history remain active with Mayree Tech & Designs.',
      });
    }

    if (keepWorking === false) {
      await prisma.user.delete({
        where: { id: userId },
      });
      return res.json({
        retained: false,
        deleted: true,
        message: 'Your data has been permanently removed from our system as requested.',
      });
    }

    res.status(400).json({ message: 'Invalid selection' });
  } catch (error) {
    console.error('Retention decision error:', error);
    res.status(500).json({ message: 'Failed to process your decision', error: error.message });
  }
});

// Client Portal: Approve delivery or request revisions during CLIENT_REVIEW
router.put('/projects/:id/review-response', protect, async (req, res) => {
  try {
    const userId = req.user.id || req.user.userId;
    const { decision, note } = req.body;
    const project = await prisma.project.findUnique({ where: { id: req.params.id } });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    if (project.clientId !== userId) {
      return res.status(403).json({ message: 'Not authorized for this project' });
    }

    const isApprove = decision === 'APPROVE';
    const nextStatus = isApprove ? 'COMPLETED' : 'IN_PROGRESS';
    const nextStage = isApprove ? 'Handover' : 'Development';

    const updated = await prisma.$transaction(async (tx) => {
      if (!isApprove && note && note.trim()) {
        await tx.projectUpdate.create({
          data: {
            message: `Client Revision Request: ${note.trim()}`,
            isApprovedByAdmin: true,
            projectId: project.id,
            authorId: userId,
          },
        });
      }

      return tx.project.update({
        where: { id: project.id },
        data: {
          status: nextStatus,
          stage: nextStage,
        },
      });
    });

    res.json(updated);
  } catch (error) {
    console.error('Client review response error:', error);
    res.status(500).json({ message: 'Failed to submit review response', error: error.message });
  }
});

export default router;