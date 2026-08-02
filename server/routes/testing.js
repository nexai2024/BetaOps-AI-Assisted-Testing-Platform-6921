import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import prisma from '../prisma.js';
import { z } from 'zod';

const router = Router();

const testPlanSchema = z.object({
  name: z.string().min(1, 'Test plan name is required'),
  description: z.string().nullable().optional(),
  template: z.string().nullable().optional(),
  requiredSignoffs: z.array(z.string()).optional().default([]),
});

const testCycleSchema = z.object({
  name: z.string().min(1, 'Test cycle name is required'),
  version: z.string().nullable().optional(),
  branch: z.string().nullable().optional(),
  commitSha: z.string().nullable().optional(),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).optional().default('PLANNED'),
  testPlanId: z.string().min(1, 'Test plan ID is required'),
});

const testCaseInstanceSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'BLOCKED', 'PASSED', 'FAILED', 'SKIPPED']).optional(),
  notes: z.string().nullable().optional(),
  environment: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  signedBy: z.string().nullable().optional(),
  signedAt: z.string().nullable().optional().transform(v => v ? new Date(v) : null),
  executedAt: z.string().nullable().optional().transform(v => v ? new Date(v) : null),
  evidence: z.string().nullable().optional(),
});

// Middleware to validate schemas
const validateSchema = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    next(error);
  }
};

// --- Test Plans Endpoints ---

// GET test plans
router.get('/projects/:projectId/test-plans', requireAuth, async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const testPlans = await prisma.testPlan.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(testPlans);
  } catch (error) {
    next(error);
  }
});

// POST create test plan
router.post('/projects/:projectId/test-plans', requireAuth, validateSchema(testPlanSchema), async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const testPlan = await prisma.testPlan.create({
      data: {
        ...req.body,
        projectId,
      },
    });
    res.status(201).json(testPlan);
  } catch (error) {
    next(error);
  }
});

// --- Test Cycles Endpoints ---

// GET test cycles for a project
router.get('/projects/:projectId/test-cycles', requireAuth, async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const testCycles = await prisma.testCycle.findMany({
      where: { projectId },
      include: {
        testPlan: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(testCycles);
  } catch (error) {
    next(error);
  }
});

// GET a specific test cycle by ID
router.get('/test-cycles/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const testCycle = await prisma.testCycle.findUnique({
      where: { id },
      include: {
        testPlan: true,
      },
    });
    if (!testCycle) {
      return res.status(404).json({ error: 'Test cycle not found' });
    }
    res.json(testCycle);
  } catch (error) {
    next(error);
  }
});

// POST create test cycle
router.post('/projects/:projectId/test-cycles', requireAuth, validateSchema(testCycleSchema), async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Create the test cycle
    const testCycle = await prisma.testCycle.create({
      data: {
        ...req.body,
        projectId,
      },
    });

    // Automatically clone project's test cases (TestArtifacts) as TestCaseInstances under this cycle!
    const artifacts = await prisma.testArtifact.findMany({
      where: { projectId },
    });

    if (artifacts.length > 0) {
      await Promise.all(
        artifacts.map((art) =>
          prisma.testCaseInstance.create({
            data: {
              status: 'TODO',
              testCycleId: testCycle.id,
              testArtifactId: art.id,
              assigneeId: req.user.id,
            },
          })
        )
      );
    }

    res.status(201).json(testCycle);
  } catch (error) {
    next(error);
  }
});

// --- Test Case Instances Endpoints (Kanban) ---

// GET test case instances for a cycle
router.get('/test-cycles/:cycleId/instances', requireAuth, async (req, res, next) => {
  try {
    const { cycleId } = req.params;
    const instances = await prisma.testCaseInstance.findMany({
      where: { testCycleId: cycleId },
      include: {
        testArtifact: {
          include: {
            features: true,
          }
        },
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json(instances);
  } catch (error) {
    next(error);
  }
});

// PUT update a test case instance (e.g. dragging columns, execution modal submission)
router.put('/test-case-instances/:id', requireAuth, validateSchema(testCaseInstanceSchema), async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.testCaseInstance.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ error: 'Test case instance not found' });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // If status changed to PASSED or FAILED, set executedAt to now if not provided
    if (updateData.status && updateData.status !== existing.status) {
      if (['PASSED', 'FAILED', 'SKIPPED'].includes(updateData.status) && !updateData.executedAt) {
        updateData.executedAt = new Date();
      }
    }

    const updated = await prisma.testCaseInstance.update({
      where: { id },
      data: updateData,
      include: {
        testArtifact: true,
        assignee: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
});

export default router;
