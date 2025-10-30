import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@betaops.dev' },
    update: {},
    create: {
      email: 'demo@betaops.dev',
      name: 'Demo User',
      role: 'OWNER',
    },
  });

  console.log('✅ Created demo user');

  // Create TodoApp SPA project
  const todoProject = await prisma.project.upsert({
    where: { id: 'todo-spa-project' },
    update: {},
    create: {
      id: 'todo-spa-project',
      name: 'TodoApp SPA',
      description: 'Simple task management application for productivity',
      repositories: ['https://github.com/company/todoapp'],
      environments: ['development', 'staging', 'production'],
      riskLevel: 'LOW',
      complianceMode: false,
      ownerId: demoUser.id,
    },
  });

  // Create MedRecord Portal project
  const medProject = await prisma.project.upsert({
    where: { id: 'medrecord-project' },
    update: {},
    create: {
      id: 'medrecord-project',
      name: 'MedRecord Portal',
      description: 'HIPAA-compliant patient record management system',
      repositories: ['https://github.com/company/medrecord-portal'],
      environments: ['staging', 'production'],
      regulatoryRegime: 'HIPAA',
      riskLevel: 'HIGH',
      complianceMode: true,
      ownerId: demoUser.id,
    },
  });

  console.log('✅ Created demo projects');

  // Create features for TodoApp
  const todoFeatures = await Promise.all([
    prisma.feature.create({
      data: {
        name: 'Task Management',
        description: 'Core task CRUD operations',
        tags: ['core', 'crud'],
        projectId: todoProject.id,
      },
    }),
    prisma.feature.create({
      data: {
        name: 'User Authentication',
        description: 'Login, registration, and session management',
        tags: ['auth', 'security'],
        projectId: todoProject.id,
      },
    }),
    prisma.feature.create({
      data: {
        name: 'Dark Mode',
        description: 'Theme switching functionality',
        tags: ['ui', 'theme'],
        projectId: todoProject.id,
      },
    }),
  ]);

  // Create features for MedRecord
  const medFeatures = await Promise.all([
    prisma.feature.create({
      data: {
        name: 'Patient Records',
        description: 'HIPAA-compliant patient data management',
        tags: ['core', 'hipaa', 'pii'],
        projectId: medProject.id,
      },
    }),
    prisma.feature.create({
      data: {
        name: 'Access Controls',
        description: 'Role-based access control system',
        tags: ['security', 'rbac'],
        projectId: medProject.id,
      },
    }),
  ]);

  console.log('✅ Created demo features');

  // Create test artifacts
  const testArtifacts = await Promise.all([
    prisma.testArtifact.create({
      data: {
        type: 'USER_STORY',
        title: 'Create New Task',
        content: JSON.stringify({
          story: 'As a user, I want to create new tasks so that I can track my work',
          acceptanceCriteria: [
            'User can enter task title and description',
            'Task is saved with current timestamp',
            'Task appears in task list immediately',
          ],
        }),
        source: 'AI',
        projectId: todoProject.id,
        features: {
          connect: [{ id: todoFeatures[0].id }],
        },
      },
    }),
    prisma.testArtifact.create({
      data: {
        type: 'TEST_CASE',
        title: 'Login Validation',
        content: JSON.stringify({
          steps: [
            'Navigate to login page',
            'Enter invalid credentials',
            'Click login button',
            'Verify error message is displayed',
          ],
          expectedResult: 'User sees appropriate error message',
        }),
        source: 'MANUAL',
        projectId: todoProject.id,
        features: {
          connect: [{ id: todoFeatures[1].id }],
        },
      },
    }),
  ]);

  // Create test plan
  const testPlan = await prisma.testPlan.create({
    data: {
      name: 'Release v2.1.0',
      description: 'Comprehensive testing for major release',
      template: 'regression',
      requiredSignoffs: ['MAINTAINER'],
      projectId: todoProject.id,
    },
  });

  // Create test cycle
  const testCycle = await prisma.testCycle.create({
    data: {
      name: 'Release v2.1.0 - Cycle 1',
      version: '2.1.0',
      branch: 'release/2.1.0',
      commitSha: 'abc123def456',
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      testPlanId: testPlan.id,
      projectId: todoProject.id,
    },
  });

  // Create test case instances
  await Promise.all(
    testArtifacts.map((artifact) =>
      prisma.testCaseInstance.create({
        data: {
          status: 'TODO',
          environment: 'staging',
          testCycleId: testCycle.id,
          testArtifactId: artifact.id,
          assigneeId: demoUser.id,
        },
      })
    )
  );

  // Create beta testers
  await Promise.all([
    prisma.betaTester.create({
      data: {
        externalEmail: 'tester1@example.com',
        ndaAcceptedAt: new Date(),
        reliabilityScore: 0.92,
        projectId: todoProject.id,
      },
    }),
    prisma.betaTester.create({
      data: {
        externalEmail: 'tester2@example.com',
        ndaAcceptedAt: new Date(),
        reliabilityScore: 0.87,
        projectId: todoProject.id,
      },
    }),
    prisma.betaTester.create({
      data: {
        externalEmail: 'medical.tester@hospital.com',
        ndaAcceptedAt: new Date(),
        reliabilityScore: 0.95,
        projectId: medProject.id,
      },
    }),
  ]);

  // Create quality gates
  await Promise.all([
    prisma.qualityGate.create({
      data: {
        name: 'Critical Test Pass Rate',
        environment: 'production',
        gateType: 'CRITICAL_PASS_RATE',
        threshold: 100.0,
        projectId: todoProject.id,
      },
    }),
    prisma.qualityGate.create({
      data: {
        name: 'Overall Pass Rate',
        environment: 'production',
        gateType: 'PASS_RATE',
        threshold: 95.0,
        projectId: todoProject.id,
      },
    }),
    prisma.qualityGate.create({
      data: {
        name: 'HIPAA Compliance Gate',
        environment: 'production',
        gateType: 'CRITICAL_PASS_RATE',
        threshold: 100.0,
        projectId: medProject.id,
      },
    }),
  ]);

  // Create notification rules
  await Promise.all([
    prisma.notificationRule.create({
      data: {
        event: 'CYCLE_COMPLETED',
        channel: 'EMAIL',
        target: 'demo@betaops.dev',
        projectId: todoProject.id,
      },
    }),
    prisma.notificationRule.create({
      data: {
        event: 'GATE_FAILED',
        channel: 'SLACK',
        target: 'https://hooks.slack.com/services/mock/webhook/url',
        projectId: medProject.id,
      },
    }),
  ]);

  console.log('✅ Created quality gates and notification rules');

  // Create audit events
  await Promise.all([
    prisma.auditEvent.create({
      data: {
        action: 'PROJECT_CREATED',
        payload: JSON.stringify({ projectName: todoProject.name }),
        projectId: todoProject.id,
        actorId: demoUser.id,
      },
    }),
    prisma.auditEvent.create({
      data: {
        action: 'TEST_CYCLE_STARTED',
        payload: JSON.stringify({ cycleName: testCycle.name }),
        projectId: todoProject.id,
        actorId: demoUser.id,
      },
    }),
  ]);

  console.log('✅ Created audit trail');

  console.log('🎉 Database seeded successfully!');
  console.log('\n📊 Summary:');
  console.log(`• Created 1 demo user: ${demoUser.email}`);
  console.log(`• Created 2 demo projects: TodoApp SPA, MedRecord Portal`);
  console.log(`• Created ${todoFeatures.length + medFeatures.length} features`);
  console.log(`• Created ${testArtifacts.length} test artifacts`);
  console.log(`• Created 1 test plan and 1 active test cycle`);
  console.log(`• Created 3 beta testers`);
  console.log(`• Created 3 quality gates`);
  console.log(`• Created 2 notification rules`);
  console.log('\n🔐 Demo credentials:');
  console.log('Email: demo@betaops.dev');
  console.log('Password: demo123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });