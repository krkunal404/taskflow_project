import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User, Project, Task, TASK_STATUSES, TASK_PRIORITIES } from '../src/models/index.js';

describe('Database Connection Guard', () => {
  test('throws an error when MONGO_URI is missing', async () => {
    const originalUri = process.env.MONGO_URI;
    delete process.env.MONGO_URI;
    await expect(connectDB('')).rejects.toThrow('MONGO_URI is not defined');
    if (originalUri !== undefined) {
      process.env.MONGO_URI = originalUri;
    }
  });
});

describe('User Model Schema & Validation', () => {
  test('validates required fields, email format, and password length', async () => {
    const invalidUser = new User({ name: 'A', email: 'bad-email', password: '123' });
    let err;
    try {
      await invalidUser.validate();
    } catch (e) {
      err = e;
    }

    expect(err.errors.name).toBeDefined();
    expect(err.errors.email).toBeDefined();
    expect(err.errors.password).toBeDefined();
  });

  test('normalizes email and strips password in toJSON', async () => {
    const user = new User({
      name: '  Alice Johnson  ',
      email: 'ALICE@Example.com',
      password: 'password123',
    });

    await expect(user.validate()).resolves.toBeUndefined();
    expect(user.name).toBe('Alice Johnson');
    expect(user.email).toBe('alice@example.com');
    expect(user.toJSON().password).toBeUndefined();
  });

  test('defines unique email index', () => {
    const indexes = User.schema.indexes();
    expect(indexes.some(([fields, opts]) => fields.email === 1 && opts.unique === true)).toBe(true);
  });
});

describe('Project Model Schema & Indexes', () => {
  test('requires name and owner and sets default empty description', async () => {
    const invalidProject = new Project({});
    let err;
    try {
      await invalidProject.validate();
    } catch (e) {
      err = e;
    }

    expect(err.errors.name).toBeDefined();
    expect(err.errors.owner).toBeDefined();

    const validProject = new Project({
      name: 'TaskFlow MVP',
      owner: new mongoose.Types.ObjectId(),
    });
    await expect(validProject.validate()).resolves.toBeUndefined();
    expect(validProject.description).toBe('');
  });

  test('defines owner, members, and compound indexes', () => {
    const indexes = Project.schema.indexes();
    expect(indexes.some(([fields]) => fields.owner === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.members === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.owner === 1 && fields.createdAt === -1)).toBe(true);
  });
});

describe('Task Model Schema, Enums & Indexes', () => {
  test('applies default status and priority and validates enums', async () => {
    const projectId = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    const validTask = new Task({
      title: 'Implement Auth',
      project: projectId,
      createdBy: userId,
    });
    await expect(validTask.validate()).resolves.toBeUndefined();
    expect(validTask.status).toBe('To Do');
    expect(validTask.priority).toBe('Medium');
    expect(TASK_STATUSES).toEqual(['To Do', 'In Progress', 'Done']);
    expect(TASK_PRIORITIES).toEqual(['Low', 'Medium', 'High']);

    const invalidTask = new Task({
      title: 'Bad Task',
      status: 'Archived',
      priority: 'Urgent',
      project: projectId,
      createdBy: userId,
    });
    let err;
    try {
      await invalidTask.validate();
    } catch (e) {
      err = e;
    }
    expect(err.errors.status).toBeDefined();
    expect(err.errors.priority).toBeDefined();
  });

  test('defines project, assignee, dueDate, and createdAt indexes', () => {
    const indexes = Task.schema.indexes();
    expect(indexes.some(([fields]) => fields.project === 1 && fields.status === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.project === 1 && fields.priority === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.assignedTo === 1 && fields.status === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.dueDate === 1)).toBe(true);
    expect(indexes.some(([fields]) => fields.createdAt === -1)).toBe(true);
  });
});

const hasLiveMongoUri =
  Boolean(process.env.MONGO_URI) && !process.env.MONGO_URI.includes('<username>');

const describeLive = hasLiveMongoUri ? describe : describe.skip;

describeLive('Live MongoDB Atlas Integration', () => {
  beforeAll(async () => {
    await connectDB(process.env.MONGO_URI);
  });

  afterAll(async () => {
    await disconnectDB();
  });

  test('connects to MongoDB Atlas successfully', () => {
    expect(mongoose.connection.readyState).toBe(1);
  });
});
