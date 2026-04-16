import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'guguyuan-arena-secret';

// Helper to promisify nedb operations
const findOne = (db, query) => new Promise((resolve, reject) => {
  db.findOne(query, (err, doc) => {
    if (err) reject(err);
    else resolve(doc);
  });
});

const insert = (db, doc) => new Promise((resolve, reject) => {
  db.insert(doc, (err, newDoc) => {
    if (err) reject(err);
    else resolve(newDoc);
  });
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, password, rank, position, wechat } = req.body;
    
    if (!name || !password) {
      return res.json({ success: false, message: '请填写完整信息' });
    }

    const db = getDb();
    
    // Check if user exists
    const existing = await findOne(db.users, { name });
    if (existing) {
      return res.json({ success: false, message: '用户名已存在' });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Insert user
    const newUser = await insert(db.users, {
      name,
      password: hashedPassword,
      rank: rank || 3,
      position: position || 'ADC',
      wechat: wechat || '',
      score: 1000,
      wins: 0,
      losses: 0,
      weeklyWins: 0,
      weeklyLosses: 0,
      isChampion: 0,
      isAdmin: 0,
      teamId: null,
      createdAt: new Date().toISOString()
    });

    res.json({
      success: true,
      user: {
        id: newUser._id,
        name: newUser.name,
        rank: newUser.rank,
        position: newUser.position,
        score: newUser.score,
        isChampion: newUser.isChampion,
        teamId: null
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.json({ success: false, message: '注册失败' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { name, password } = req.body;
    
    if (!name || !password) {
      return res.json({ success: false, message: '请填写账号密码' });
    }

    const db = getDb();
    const user = await findOne(db.users, { name });

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.json({ success: false, message: '账号或密码错误' });
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, name: user.name, isAdmin: user.isAdmin },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        rank: user.rank,
        position: user.position,
        score: user.score,
        isChampion: user.isChampion,
        isAdmin: user.isAdmin,
        teamId: user.teamId || null
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.json({ success: false, message: '登录失败' });
  }
});

// Verify token
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.json({ success: false, message: '未登录' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDb();
    const user = await findOne(db.users, { _id: decoded.id });

    if (!user) {
      return res.json({ success: false, message: '用户不存在' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        rank: user.rank,
        position: user.position,
        score: user.score,
        isChampion: user.isChampion,
        isAdmin: user.isAdmin,
        teamId: user.teamId || null
      }
    });
  } catch (error) {
    res.json({ success: false, message: 'Token无效' });
  }
});

export default router;
