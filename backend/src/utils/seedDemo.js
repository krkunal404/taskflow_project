import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { Project, Task, User } from '../models/index.js';

const DEMO_USERS = [
  {
    name: 'Jordan Taylor',
    email: 'demo@taskflow.app',
    password: 'Password@123',
    company: 'Acme Operations',
    role: 'manager',
  },
  {
    name: 'Alex Morgan',
    email: 'alex@taskflow.app',
    password: 'Password@123',
    company: 'Acme Operations',
    role: 'employee',
  },
];

async function seedDemo() {
  await connectDB();

  const users = [];
  for (const data of DEMO_USERS) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create(data);
    }
    users.push(user);
  }

  const [demoUser, teammate] = users;

  let existingProjects = await Project.find({ owner: demoUser._id });
  if (existingProjects.length === 0) {
    const q1Launch = await Project.create({
      name: 'Q1 Product Launch',
      description: 'Coordinate engineering, QA, and release readiness for the Q1 rollout.',
      owner: demoUser._id,
      members: [demoUser._id, teammate._id],
    });

    const portalMigration = await Project.create({
      name: 'Client Portal Migration',
      description: 'Migrate customer dashboards and authentication to the new API.',
      owner: demoUser._id,
      members: [demoUser._id, teammate._id],
    });

    existingProjects = [q1Launch, portalMigration];

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    await Task.insertMany([
      {
        title: 'Finalize API contract for billing endpoints',
        description: 'Review OpenAPI schema and confirm error codes with frontend team.',
        status: 'Done',
        priority: 'High',
        dueDate: new Date(now - 2 * day),
        project: q1Launch._id,
        assignedTo: demoUser._id,
        createdBy: demoUser._id,
      },
      {
        title: 'Implement role-based access middleware',
        description: 'Ensure project owners and members have distinct permissions.',
        status: 'In Progress',
        priority: 'High',
        dueDate: new Date(now + 2 * day),
        project: q1Launch._id,
        assignedTo: teammate._id,
        createdBy: demoUser._id,
      },
      {
        title: 'Prepare release checklist & smoke tests',
        description: 'Verify staging environment health checks before production cutover.',
        status: 'To Do',
        priority: 'Medium',
        dueDate: new Date(now + 5 * day),
        project: q1Launch._id,
        assignedTo: demoUser._id,
        createdBy: demoUser._id,
      },
      {
        title: 'Audit session timeout & token refresh flow',
        description: 'Confirm expired JWTs redirect cleanly to /login.',
        status: 'In Progress',
        priority: 'Medium',
        dueDate: new Date(now + 3 * day),
        project: portalMigration._id,
        assignedTo: demoUser._id,
        createdBy: demoUser._id,
      },
      {
        title: 'Update customer onboarding documentation',
        description: 'Refresh screenshots and environment variable setup guide.',
        status: 'To Do',
        priority: 'Low',
        dueDate: new Date(now + 8 * day),
        project: portalMigration._id,
        assignedTo: teammate._id,
        createdBy: demoUser._id,
      },
      {
        title: 'Archive legacy v1 webhook handlers',
        description: 'Remove deprecated routes after confirming zero traffic.',
        status: 'Done',
        priority: 'Low',
        dueDate: new Date(now - 1 * day),
        project: portalMigration._id,
        assignedTo: teammate._id,
        createdBy: demoUser._id,
      },
    ]);
  }

  console.log('Demo seed complete:');
  console.log(`  Email:    demo@taskflow.app`);
  console.log(`  Password: Password@123`);
  console.log(`  Projects: ${existingProjects.length}`);

  await disconnectDB();
}

seedDemo().catch(async (err) => {
  console.error('Failed to seed demo data:', err.message);
  await disconnectDB();
  process.exit(1);
});
