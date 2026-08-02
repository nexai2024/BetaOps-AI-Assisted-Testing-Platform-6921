import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import prisma from '../prisma.js';
import { z } from 'zod';

const router = Router();

const featureSchema = z.object({
  name: z.string().min(1, 'Feature name is required'),
  description: z.string().nullable().optional(),
  parentId: z.string().nullable().optional(),
  tags: z.array(z.string()).optional().default([]),
});

// Middleware to validate feature payload
const validateFeature = (req, res, next) => {
  try {
    req.body = featureSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    next(error);
  }
};

// GET all features for a project
router.get('/projects/:projectId/features', requireAuth, async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const features = await prisma.feature.findMany({
      where: { projectId },
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'asc' }
    });

    res.json(features);
  } catch (error) {
    next(error);
  }
});

// POST create a feature under a project
router.post('/projects/:projectId/features', requireAuth, validateFeature, async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const { name, description, parentId, tags } = req.body;

    // Check project exists
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check parent exists if parentId is provided
    if (parentId) {
      const parentFeature = await prisma.feature.findUnique({ where: { id: parentId } });
      if (!parentFeature) {
        return res.status(404).json({ error: 'Parent feature not found' });
      }
    }

    const feature = await prisma.feature.create({
      data: {
        name,
        description,
        parentId,
        tags,
        projectId
      },
      include: {
        parent: { select: { id: true, name: true } }
      }
    });

    res.status(201).json(feature);
  } catch (error) {
    next(error);
  }
});

// PUT update a feature
router.put('/features/:id', requireAuth, validateFeature, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, parentId, tags } = req.body;

    // Check feature exists
    const existingFeature = await prisma.feature.findUnique({ where: { id } });
    if (!existingFeature) {
      return res.status(404).json({ error: 'Feature not found' });
    }

    // Prevent circular parenting (cannot parent to self)
    if (parentId === id) {
      return res.status(400).json({ error: 'Feature cannot be its own parent' });
    }

    // Check parent exists if parentId is provided
    if (parentId) {
      const parentFeature = await prisma.feature.findUnique({ where: { id: parentId } });
      if (!parentFeature) {
        return res.status(404).json({ error: 'Parent feature not found' });
      }
    }

    const updatedFeature = await prisma.feature.update({
      where: { id },
      data: {
        name,
        description,
        parentId,
        tags
      },
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } }
      }
    });

    res.json(updatedFeature);
  } catch (error) {
    next(error);
  }
});

// DELETE a feature
router.delete('/features/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check feature exists
    const existingFeature = await prisma.feature.findUnique({ where: { id } });
    if (!existingFeature) {
      return res.status(404).json({ error: 'Feature not found' });
    }

    await prisma.feature.delete({ where: { id } });
    res.json({ message: 'Feature deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
