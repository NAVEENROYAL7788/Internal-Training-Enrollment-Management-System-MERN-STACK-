import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { TrainingProgram } from './models/TrainingProgram.js';
import { Enrollment } from './models/Enrollment.js';
import { AuthSession } from './models/AuthSession.js';

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required in .env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    TrainingProgram.deleteMany({}),
    Enrollment.deleteMany({}),
    AuthSession.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash('Password@123', 10);

  const [trainer1, trainer2, emp1, emp2, emp3] = await User.create([
    {
      full_name: 'Elena Rostova',
      email: 'elena.trainer@company.com',
      password_hash: passwordHash,
      role: 'TRAINER',
      department: 'Platform Engineering',
    },
    {
      full_name: 'Marcus Vance',
      email: 'marcus.trainer@company.com',
      password_hash: passwordHash,
      role: 'TRAINER',
      department: 'Security & Cloud',
    },
    {
      full_name: 'Aarav Mehta',
      email: 'aarav.employee@company.com',
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      department: 'Frontend Guild',
    },
    {
      full_name: 'Sofia Chen',
      email: 'sofia.employee@company.com',
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      department: 'Product Design',
    },
    {
      full_name: 'Liam O’Connor',
      email: 'liam.employee@company.com',
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      department: 'Data Engineering',
    },
  ]);

  const now = new Date();
  const daysFromNow = (d) => new Date(now.getTime() + d * 86400000);

  const [t1, t2, t3, t4, t5] = await TrainingProgram.create([
    {
      trainer_id: trainer1._id,
      title: 'Distributed Systems & Event-Driven Architecture',
      description:
        'Deep dive into Kafka, idempotent consumers, outbox patterns, and distributed tracing in high-throughput Node.js and Go microservices.',
      seat_limit: 12,
      enrolled_count: 2,
      start_date: daysFromNow(5),
      end_date: daysFromNow(7),
      status: 'OPEN',
    },
    {
      trainer_id: trainer2._id,
      title: 'Zero-Trust Cloud Security & Kubernetes Hardening',
      description:
        'Hands-on workshop covering RBAC, workload identity, network policies, secret rotation, and container supply-chain verification.',
      seat_limit: 2,
      enrolled_count: 2,
      start_date: daysFromNow(10),
      end_date: daysFromNow(11),
      status: 'FULL',
    },
    {
      trainer_id: trainer1._id,
      title: 'Modern React Performance & Concurrent Rendering',
      description:
        'Profiling render waterfalls, memoization boundaries, virtualized tables, and optimistic UI mutations with React 19.',
      seat_limit: 15,
      enrolled_count: 1,
      start_date: daysFromNow(14),
      end_date: daysFromNow(15),
      status: 'OPEN',
    },
    {
      trainer_id: trainer2._id,
      title: 'AI Engineering: RAG Pipelines & Eval Harnesses',
      description:
        'Build production retrieval pipelines, hybrid vector-keyword search, structured outputs, and automated regression evaluation suites.',
      seat_limit: 8,
      enrolled_count: 0,
      start_date: daysFromNow(21),
      end_date: daysFromNow(23),
      status: 'OPEN',
    },
    {
      trainer_id: trainer1._id,
      title: 'MongoDB Schema Design & Atomic Transactions',
      description:
        'Indexing strategies, aggregation pipelines, compound unique constraints, and atomic seat-reservation patterns.',
      seat_limit: 10,
      enrolled_count: 2,
      start_date: daysFromNow(-14),
      end_date: daysFromNow(-12),
      status: 'COMPLETED',
    },
  ]);

  await Enrollment.create([
    { training_id: t1._id, employee_id: emp1._id, status: 'ENROLLED' },
    { training_id: t1._id, employee_id: emp2._id, status: 'ENROLLED' },
    { training_id: t2._id, employee_id: emp2._id, status: 'ENROLLED' },
    { training_id: t2._id, employee_id: emp3._id, status: 'ENROLLED' },
    { training_id: t3._id, employee_id: emp1._id, status: 'ENROLLED' },
    { training_id: t5._id, employee_id: emp1._id, status: 'COMPLETED' },
    { training_id: t5._id, employee_id: emp3._id, status: 'COMPLETED' },
  ]);

  console.log('Seeded users, training_programs, and enrollments successfully.');
  console.log('Demo credentials (Password@123):');
  console.log('  TRAINER : elena.trainer@company.com');
  console.log('  EMPLOYEE: aarav.employee@company.com');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
