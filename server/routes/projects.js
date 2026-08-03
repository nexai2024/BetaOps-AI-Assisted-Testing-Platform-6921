import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import prisma from '../prisma.js';
import { z } from 'zod';

const router = Router();

const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().nullable().optional(),
  repositories: z.array(z.string()).optional().default([]),
  environments: z.array(z.string()).optional().default(['development']),
  regulatoryRegime: z.enum(['HIPAA', 'PCI_DSS', 'GDPR', 'SOX', 'FDA', 'CUSTOM']).nullable().optional(),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional().default('LOW'),
  releaseSchedule: z.string().nullable().optional(),
  complianceMode: z.boolean().optional().default(false),
});

// Middleware to validate project payload
const validateProject = (req, res, next) => {
  try {
    req.body = projectSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    next(error);
  }
};

// GET all projects
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// GET a project by ID
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatar: true }
        },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } }
          }
        }
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// POST create a project
router.post('/', requireAuth, validateProject, async (req, res, next) => {
  try {
    const project = await prisma.project.create({
      data: {
        ...req.body,
        ownerId: req.user.id,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });
    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
});

// PUT update a project
router.put('/:id', requireAuth, validateProject, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if project exists
    const existingProject = await prisma.project.findUnique({ where: { id } });
    if (!existingProject) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: req.body,
      include: {
        owner: {
          select: { id: true, name: true, email: true, avatar: true }
        }
      }
    });

    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
});

// DELETE a project
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if project exists
    const existingProject = await prisma.project.findUnique({ where: { id } });
    if (!existingProject) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await prisma.project.delete({ where: { id } });
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
