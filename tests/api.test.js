import request from 'supertest';
import app from '../server/index.js';
import prisma from '../server/prisma.js';

describe('BetaOps API Endpoints', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('GET /api/health returns 200 OK', async () => {
    const res = await request(app)
      .get('/api/health');

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status');
    expect(res.body.status).toEqual('OK');
  });

  test('POST /api/auth/sync without token returns 401', async () => {
    const res = await request(app)
      .post('/api/auth/sync');

    expect(res.statusCode).toEqual(401);
  });

  test('GET /api/projects without token returns 401', async () => {
    const res = await request(app)
      .get('/api/projects');

    expect(res.statusCode).toEqual(401);
  });
});
