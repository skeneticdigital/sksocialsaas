const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const UserModel = require('../models/userModel');

const DEFAULT_USERS = [
  {
    fullName: 'Skenetic Super Admin',
    email: 'admin@skeneticdigital.com',
    password: 'Admin@123',
    role: 'super_admin',
  },
  {
    fullName: 'Skenetic Demo User',
    email: 'demo@skeneticdigital.com',
    password: 'Demo@123',
    role: 'customer',
  },
];

async function seedUsers() {
  for (const item of DEFAULT_USERS) {
    const existing = await UserModel.findByEmail(item.email);
    if (existing) {
      console.log(`[SEED] User already exists: ${item.email}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(item.password, 12);
    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, is_email_verified, status)
       VALUES (?, ?, ?, ?, TRUE, 'active')`,
      [item.fullName, item.email, passwordHash, item.role]
    );

    if (item.role !== 'super_admin') {
      await UserModel.assignDefaultTrialSubscription(result.insertId);
    }

    console.log(`[SEED] Created ${item.role}: ${item.email} / ${item.password}`);
  }
}

if (require.main === module) {
  seedUsers()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[SEED] Failed to seed users:', err.message);
      process.exit(1);
    });
}

module.exports = { seedUsers };
