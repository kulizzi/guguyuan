import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'guguyuan-arena-secret';

// Nedb promisify helpers
const find = (db, query) => new Promise((res, rej) => db.find(query, (e, d) => e ? rej(e) : res(d)));
const findOne = (db, query) => new Promise((res, rej) => db.findOne(query, (e, d) => e ? rej(e) : res(d)));
const insert = (db, doc) => new Promise((res, rej) => db.insert(doc, (e, d) => e ? rej(e) : res(d)));
const update = (db, query, upd) => new Promise((res, rej) => db.update(query, { $set: upd }, {}, (e, n) => e ? rej(e) : res(n)));
const remove = (db, query) => new Promise((res, rej) => db.remove(query, {}, (e, n) => e ? rej(e) : res(n)));

// Auth middleware
const auth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.json({ success: false, message: '未登录' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.isAdmin) return res.json({ success: false, message: '无权限' });
    req.admin = decoded;
    next();
  } catch {
    res.json({ success: false, message: 'Token无效' });
  }
};

// ============ 管理员登录 ============
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.json({ success: false, message: '请填写账号密码' });

    const db = getDb();
    const admin = await findOne(db.users, { name: username, isAdmin: 1 });
    if (!admin || !bcrypt.compareSync(password, admin.password)) {
      return res.json({ success: false, message: '账号或密码错误' });
    }

    const token = jwt.sign({ id: admin._id, name: admin.name, isAdmin: true }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: admin._id, name: admin.name, isAdmin: true } });
  } catch (error) {
    console.error('Admin login error:', error);
    res.json({ success: false, message: '登录失败' });
  }
});

// ============ 队伍管理 ============

// 获取所有队伍（含成员详情）
router.get('/teams', auth, async (req, res) => {
  try {
    const db = getDb();
    const teams = await find(db.teams, {});
    const users = await find(db.users, { isAdmin: 0 });

    const enriched = teams.map(team => {
      const members = team.memberIds
        ? users.filter(u => team.memberIds.includes(u._id))
        : [];
      return {
        id: team._id,
        name: team.name,
        captainId: team.captainId,
        memberIds: team.memberIds || [],
        members: members.map(u => ({
          id: u._id,
          name: u.name,
          rank: u.rank,
          position: u.position,
          score: u.score
        })),
        totalScore: members.reduce((s, u) => s + (u.rank || 0), 0),
        wins: team.wins || 0,
        losses: team.losses || 0,
        createdAt: team.createdAt
      };
    });

    enriched.sort((a, b) => b.totalScore - a.totalScore);
    res.json({ success: true, teams: enriched });
  } catch (error) {
    console.error('Get teams error:', error);
    res.json({ success: false, message: '获取队伍列表失败' });
  }
});

// 创建队伍
router.post('/teams', auth, async (req, res) => {
  try {
    const { name, captainId, memberIds } = req.body;
    if (!name || !memberIds || memberIds.length !== 5) {
      return res.json({ success: false, message: '队名必填，且需恰好5名成员' });
    }

    const db = getDb();

    // 检查队名是否重复
    const existing = await findOne(db.teams, { name });
    if (existing) return res.json({ success: false, message: '队名已存在' });

    // 检查成员是否已在其他队伍
    for (const uid of memberIds) {
      const player = await findOne(db.users, { _id: uid });
      if (player?.teamId) return res.json({ success: false, message: `玩家${player.name}已在其他队伍` });
    }

    const team = {
      name,
      captainId,
      memberIds,
      wins: 0,
      losses: 0,
      createdAt: new Date().toISOString()
    };

    const created = await insert(db.teams, team);

    // 更新所有成员
    for (const uid of memberIds) {
      await update(db.users, { _id: uid }, { teamId: created._id });
    }

    res.json({ success: true, message: '队伍创建成功', teamId: created._id });
  } catch (error) {
    console.error('Create team error:', error);
    res.json({ success: false, message: '创建队伍失败' });
  }
});

// 删除队伍
router.delete('/teams/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDb();

    const team = await findOne(db.teams, { _id: id });
    if (!team) return res.json({ success: false, message: '队伍不存在' });

    // 移除所有成员的队伍归属
    for (const uid of team.memberIds || []) {
      await update(db.users, { _id: uid }, { teamId: null });
    }

    await remove(db.teams, { _id: id });
    res.json({ success: true, message: '队伍已删除' });
  } catch (error) {
    console.error('Delete team error:', error);
    res.json({ success: false, message: '删除队伍失败' });
  }
});

// ============ 赛程管理 ============

// 创建/更新本周赛程（擂主队伍 + 挑战者队伍）
router.post('/matches', auth, async (req, res) => {
  try {
    const { weekNumber, date, time, defenderTeamId, challengerTeamId, bounty } = req.body;
    const db = getDb();

    if (!weekNumber || !date) {
      return res.json({ success: false, message: '周次和日期必填' });
    }

    const existing = await findOne(db.matches, { weekNumber: parseInt(weekNumber) });

    const matchData = {
      weekNumber: parseInt(weekNumber),
      date,
      time: time || '20:00',
      defenderTeamId: defenderTeamId || null,
      challengerTeamId: challengerTeamId || null,
      bounty: bounty || 200,
      status: existing ? existing.status : 'signup',
    };

    if (existing) {
      await update(db.matches, { weekNumber: parseInt(weekNumber) }, matchData);
    } else {
      await insert(db.matches, { ...matchData, createdAt: new Date().toISOString() });
    }

    res.json({ success: true, message: '赛程保存成功' });
  } catch (error) {
    console.error('Create match error:', error);
    res.json({ success: false, message: '保存赛程失败' });
  }
});

// 录入比赛结果（按队伍更新所有成员分数）
router.post('/matches/:id/result', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { result } = req.body; // 'defender_win' | 'challenger_win'
    const db = getDb();

    const match = await findOne(db.matches, { _id: id });
    if (!match) return res.json({ success: false, message: '比赛不存在' });

    await update(db.matches, { _id: id }, { result, status: 'completed' });

    // 更新获胜方 & 失败方队伍的所有成员
    const winnerId = result === 'defender_win' ? match.defenderTeamId : match.challengerTeamId;
    const loserId = result === 'defender_win' ? match.challengerTeamId : match.defenderTeamId;

    const winnerTeam = winnerId ? await findOne(db.teams, { _id: winnerId }) : null;
    const loserTeam = loserId ? await findOne(db.teams, { _id: loserId }) : null;

    if (winnerTeam) {
      await update(db.teams, { _id: winnerId }, { wins: (winnerTeam.wins || 0) + 1 });
    }
    if (loserTeam) {
      await update(db.teams, { _id: loserId }, { losses: (loserTeam.losses || 0) + 1 });
    }

    // 批量更新成员分数
    const memberUpdate = async (teamId, isWin) => {
      if (!teamId) return;
      const team = await findOne(db.teams, { _id: teamId });
      if (!team) return;
      for (const uid of team.memberIds || []) {
        const user = await findOne(db.users, { _id: uid });
        if (!user) continue;
        const delta = isWin ? 20 : -10;
        await update(db.users, { _id: uid }, {
          wins: (user.wins || 0) + (isWin ? 1 : 0),
          losses: (user.losses || 0) + (isWin ? 0 : 1),
          score: Math.max(0, (user.score || 1000) + delta)
        });
        await insert(db.scores, {
          userId: uid,
          matchId: id,
          change: delta,
          reason: `第${match.weekNumber}周周赛`,
          createdAt: new Date().toISOString()
        });
      }
    };

    await memberUpdate(winnerId, true);
    await memberUpdate(loserId, false);

    res.json({ success: true, message: '结果已录入，5名队员分数已更新' });
  } catch (error) {
    console.error('Update result error:', error);
    res.json({ success: false, message: '录入结果失败' });
  }
});

// ============ 选手管理 ============

// 获取所有选手（admin view）
router.get('/players', auth, async (req, res) => {
  try {
    const db = getDb();
    const players = await find(db.users, { isAdmin: 0 });
    const teams = await find(db.teams, {});

    players.sort((a, b) => (b.score || 1000) - (a.score || 1000));

    const formatted = players.map(p => {
      const team = teams.find(t => t._id === p.teamId);
      return {
        id: p._id,
        name: p.name,
        rank: p.rank,
        position: p.position,
        wechat: p.wechat,
        score: p.score || 1000,
        wins: p.wins || 0,
        losses: p.losses || 0,
        teamId: p.teamId,
        teamName: team?.name || null,
        createdAt: p.createdAt
      };
    });

    res.json({ success: true, players: formatted });
  } catch (error) {
    console.error('Get players error:', error);
    res.json({ success: false, message: '获取选手列表失败' });
  }
});

// 更新选手
router.put('/players/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rank, position, wechat } = req.body;
    const db = getDb();

    const upd = {};
    if (rank !== undefined) upd.rank = rank;
    if (position !== undefined) upd.position = position;
    if (wechat !== undefined) upd.wechat = wechat;

    await update(db.users, { _id: id }, upd);
    res.json({ success: true, message: '选手信息已更新' });
  } catch (error) {
    res.json({ success: false, message: '更新失败' });
  }
});

// 手动调整选手分数
router.post('/players/:id/score', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { change, reason } = req.body;
    const db = getDb();

    const player = await findOne(db.users, { _id: id });
    if (!player) return res.json({ success: false, message: '选手不存在' });

    const delta = parseInt(change) || 0;
    await update(db.users, { _id: id }, {
      score: Math.max(0, (player.score || 1000) + delta)
    });

    if (reason) {
      await insert(db.scores, {
        userId: id,
        change: delta,
        reason,
        createdAt: new Date().toISOString()
      });
    }

    res.json({ success: true, message: '分数已更新' });
  } catch (error) {
    res.json({ success: false, message: '更新失败' });
  }
});

// 删除选手
router.delete('/players/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await remove(db.users, { _id: id, isAdmin: 0 });
    res.json({ success: true, message: '选手已删除' });
  } catch (error) {
    res.json({ success: false, message: '删除失败' });
  }
});

// ============ 签到管理 ============

// 确认/取消签到
router.post('/signups/:id/confirm', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await update(db.signups, { _id: id }, { status: 'confirmed' });
    res.json({ success: true, message: '已确认签到' });
  } catch (error) {
    res.json({ success: false, message: '确认失败' });
  }
});

export default router;
