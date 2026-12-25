import 'dotenv/config';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import validateObjectId from '../src/middleware/validateObjectId.js';
import { Project, Task, User } from '../src/models/index.js';
import { signToken, verifyToken } from '../src/utils/jwt.js';

const ORIGINAL_JWT_SECRET = process.env.JWT_SECRET;

beforeAll(() => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'test_jwt_secret_for_unit_tests_only';
  }
});

afterAll(() => {
  if (ORIGINAL_JWT_SECRET === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = ORIGINAL_JWT_SECRET;
  }
});

describe('Health & Fallback Routes', () => {
  test('GET / returns API running status', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('GET /api/health returns 200 ok with Helmet security headers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  test('GET /api/unknown returns 404 JSON error', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('JWT Utilities & Protected Route Guards', () => {
  test('signs and verifies HS256 token with sub claim', () => {
    const userId = new mongoose.Types.ObjectId().toString();
    const token = signToken(userId);
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe(userId);
  });

  test('rejects unauthenticated requests with 401', async () => {
    const endpoints = [
      ['get', '/api/auth/me'],
      ['get', '/api/projects'],
      ['get', '/api/tasks'],
      ['get', '/api/users/profile'],
    ];

    for (const [method, url] of endpoints) {
      const res = await request(app)[method](url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  test('rejects malformed Bearer tokens with 401', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('Request Validation & ObjectId Middleware', () => {
  test('POST /api/auth/register rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('POST /api/auth/login rejects missing credentials with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'bad',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/google validates credential and returns 503 when GOOGLE_CLIENT_ID is unset', async () => {
    const invalid = await request(app).post('/api/auth/google').send({});
    expect(invalid.status).toBe(400);

    const originalClientId = process.env.GOOGLE_CLIENT_ID;
    delete process.env.GOOGLE_CLIENT_ID;
    const unconfigured = await request(app)
      .post('/api/auth/google')
      .send({ credential: 'dummy.google.token' });
    expect(unconfigured.status).toBe(503);
    if (originalClientId !== undefined) {
      process.env.GOOGLE_CLIENT_ID = originalClientId;
    }
  });

  test('POST /api/auth/forgot-password and /reset-password validate inputs', async () => {
    const forgotInvalid = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'not-valid' });
    expect(forgotInvalid.status).toBe(400);

    const resetInvalid = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: '', newPassword: '123' });
    expect(resetInvalid.status).toBe(400);
  });

  test('validateObjectId passes valid ObjectId and rejects invalid ObjectId with 400 AppError', () => {
    const middleware = validateObjectId('id');
    let nextArg;

    middleware({ params: { id: 'not-a-valid-id' } }, {}, (err) => {
      nextArg = err;
    });
    expect(nextArg).toBeDefined();
    expect(nextArg.statusCode).toBe(400);

    let validNextArg = 'unset';
    middleware({ params: { id: new mongoose.Types.ObjectId().toString() } }, {}, (err) => {
      validNextArg = err;
    });
    expect(validNextArg).toBeUndefined();
  });
});

const hasLiveMongoUri =
  Boolean(process.env.MONGO_URI) && !process.env.MONGO_URI.includes('<username>');

const describeLive = hasLiveMongoUri ? describe : describe.skip;

describeLive('Live Atlas End-to-End API Integration', () => {
  let tokenA;
  let tokenB;
  let userAId;
  let projectId;
  let taskId;

  beforeAll(async () => {
    await connectDB(process.env.MONGO_URI);
  });

  afterAll(async () => {
    if (projectId) await Task.deleteMany({ project: projectId });
    if (projectId) await Project.deleteById?.(projectId).catch(() => Project.deleteOne({ _id: projectId }));
    if (userAId) await User.deleteMany({ email: { $in: ['testa@taskflow.dev', 'testb@taskflow.dev'] } });
    await disconnectDB();
  });

  test('registers user, prevents duplicate email, logs in, and creates project/task', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      name: 'User A',
      company: 'Alpha Corp',
      email: 'testa@taskflow.dev',
      password: 'password123',
    });
    expect(regA.status).toBe(201);
    expect(regA.body.data.user.password).toBeUndefined();
    tokenA = regA.body.data.token;
    userAId = regA.body.data.user._id;

    const dup = await request(app).post('/api/auth/register').send({
      name: 'User A Dup',
      company: 'Alpha Corp',
      email: 'testa@taskflow.dev',
      password: 'password123',
    });
    expect(dup.status).toBe(409);

    const regB = await request(app).post('/api/auth/register').send({
      name: 'User B',
      company: 'Beta Corp',
      email: 'testb@taskflow.dev',
      password: 'password123',
    });
    expect(regB.status).toBe(201);
    tokenB = regB.body.data.token;
    const userBId = regB.body.data.user._id;

    const crossCompanyProj = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Cross Company Attempt', members: [userBId] });
    expect(crossCompanyProj.status).toBe(400);

    const invalidRole = await request(app)
      .post('/api/users')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        name: 'Invalid Role User',
        email: 'badrole@taskflow.dev',
        password: 'password123',
        role: 'superadmin',
      });
    expect(invalidRole.status).toBe(400);

    const proj = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Integration Project', description: 'Testing' });
    expect(proj.status).toBe(201);
    projectId = proj.body.data.project._id;

    const forbiddenProj = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenProj.status).toBe(403);

    const task = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'First Task', project: projectId, priority: 'High' });
    expect(task.status).toBe(201);
    taskId = task.body.data.task._id;

    const statusUpdate = await request(app)
      .patch(`/api/tasks/${taskId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'In Progress' });
    expect(statusUpdate.status).toBe(200);
    expect(statusUpdate.body.data.task.status).toBe('In Progress');

    const delTask = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(delTask.status).toBe(200);

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'testa@taskflow.dev' });
    expect(forgot.status).toBe(200);
    expect(forgot.body.data.resetToken).toBeDefined();

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.data.resetToken,
      newPassword: 'newpassword123',
    });
    expect(reset.status).toBe(200);

    const loginNew = await request(app).post('/api/auth/login').send({
      email: 'testa@taskflow.dev',
      password: 'newpassword123',
    });
    expect(loginNew.status).toBe(200);
  }, 20000);
});
