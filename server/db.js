import Datastore from 'nedb';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Ensure data directory exists
const dataDir = join(__dirname, 'data');
mkdirSync(dataDir, { recursive: true });

// Create databases
const userDb = new Datastore({ filename: join(dataDir, 'users.db'), autoload: true });
const matchDb = new Datastore({ filename: join(dataDir, 'matches.db'), autoload: true });
const signupDb = new Datastore({ filename: join(dataDir, 'signups.db'), autoload: true });
const scoreDb = new Datastore({ filename: join(dataDir, 'scores.db'), autoload: true });
const teamDb = new Datastore({ filename: join(dataDir, 'teams.db'), autoload: true });

// Ensure indexes
userDb.ensureIndex({ fieldName: 'name', unique: true });
userDb.ensureIndex({ fieldName: 'teamId' });
matchDb.ensureIndex({ fieldName: 'weekNumber' });
signupDb.ensureIndex({ fieldName: 'weekNumber' });
signupDb.ensureIndex({ fieldName: 'userId' });
scoreDb.ensureIndex({ fieldName: 'userId' });
teamDb.ensureIndex({ fieldName: 'name', unique: true });
teamDb.ensureIndex({ fieldName: 'weekNumber' });

export function getDb() {
  return { users: userDb, matches: matchDb, signups: signupDb, scores: scoreDb, teams: teamDb };
}

export async function initDatabase() {
  return new Promise((resolve, reject) => {
    // Check if admin exists
    userDb.findOne({ name: 'admin' }, (err, admin) => {
      if (err) {
        console.error('Database init error:', err);
        return reject(err);
      }

      if (!admin) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);

        userDb.insert({
          name: 'admin',
          password: hashedPassword,
          rank: 5,
          position: '管理',
          wechat: 'admin',
          score: 2000,
          wins: 0,
          losses: 0,
          weeklyWins: 0,
          weeklyLosses: 0,
          isChampion: 0,
          isAdmin: 1,
          teamId: null,
          createdAt: new Date().toISOString()
        }, (err) => {
          if (err) console.error('Failed to create admin:', err);
          else console.log('Admin user created: admin / admin123');
        });
      }

      console.log('Database initialized');
      resolve({ users: userDb, matches: matchDb, signups: signupDb, scores: scoreDb, teams: teamDb });
    });
  });
}

export default { users: userDb, matches: matchDb, signups: signupDb, scores: scoreDb, teams: teamDb };
