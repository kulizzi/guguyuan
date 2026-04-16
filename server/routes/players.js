import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

// Nedb promisify helpers
const find = (db, query, projection = {}) => new Promise((resolve, reject) => {
  db.find(query, projection, (err, docs) => {
    if (err) reject(err);
    else resolve(docs);
  });
});

const findOne = (db, query) => new Promise((resolve, reject) => {
  db.findOne(query, (err, doc) => {
    if (err) reject(err);
    else resolve(doc);
  });
});

// 获取所有选手列表
router.get('/', async (req, res) => {
  try {
    const { sort = 'score', rank, search } = req.query;
    const db = getDb();

    let query = { isAdmin: 0 };
    if (rank) query.rank = parseInt(rank);
    if (search) query.name = { $regex: search, $options: 'i' };

    let players = await find(db.users, query, { password: 0 });
    const teams = await find(db.teams, {});

    // Sort
    switch (sort) {
      case 'wins':
        players.sort((a, b) => (b.wins || 0) - (a.wins || 0));
        break;
      case 'weekly':
        players.sort((a, b) => (b.weeklyWins || 0) - (a.weeklyWins || 0));
        break;
      default:
        players.sort((a, b) => (b.score || 1000) - (a.score || 1000));
    }

    const formatted = players.map(p => {
      const team = teams.find(t => t._id === p.teamId);
      return {
        id: p._id,
        name: p.name,
        rank: p.rank,
        position: p.position,
        score: p.score || 1000,
        wins: p.wins || 0,
        losses: p.losses || 0,
        weeklyWins: p.weeklyWins || 0,
        isChampion: p.isChampion,
        teamId: p.teamId || null,
        teamName: team?.name || null
      };
    });

    res.json({ success: true, players: formatted });
  } catch (error) {
    console.error('Get players error:', error);
    res.json({ success: false, message: '获取选手列表失败' });
  }
});

// 获取单个选手（含队伍信息 + 历史比赛）
router.get('/:id', async (req, res) => {
  try {
    const db = getDb();
    const player = await findOne(db.users, { _id: req.params.id });

    if (!player) return res.json({ success: false, message: '选手不存在' });

    const teams = await find(db.teams, {});
    const team = teams.find(t => t._id === player.teamId);

    // 查找该选手所在队伍参加过的比赛
    const matches = [];
    if (player.teamId) {
      const allMatches = await find(db.matches, {});
      for (const m of allMatches) {
        if (m.defenderTeamId === player.teamId || m.challengerTeamId === player.teamId) {
          const defTeam = teams.find(t => t._id === m.defenderTeamId);
          const chaTeam = teams.find(t => t._id === m.challengerTeamId);
          matches.push({
            ...m,
            weekNumber: m.weekNumber,
            date: m.date,
            result: m.result,
            defenderName: defTeam?.name || '未知',
            challengerName: chaTeam?.name || '未知',
            isDefender: m.defenderTeamId === player.teamId
          });
        }
      }
    }

    matches.sort((a, b) => b.weekNumber - a.weekNumber);

    res.json({
      success: true,
      player: {
        id: player._id,
        name: player.name,
        rank: player.rank,
        position: player.position,
        score: player.score || 1000,
        wins: player.wins || 0,
        losses: player.losses || 0,
        weeklyWins: player.weeklyWins || 0,
        weeklyLosses: player.weeklyLosses || 0,
        isChampion: player.isChampion,
        teamId: player.teamId || null,
        teamName: team?.name || null,
        createdAt: player.createdAt
      },
      matches: matches.slice(0, 10)
    });
  } catch (error) {
    console.error('Get player error:', error);
    res.json({ success: false, message: '获取选手信息失败' });
  }
});

// 获取当前擂主（最高分队伍）
router.get('/champion/current', async (req, res) => {
  try {
    const db = getDb();
    const teams = await find(db.teams, {});

    // 按胜率排序，优先胜场多的
    const sorted = [...teams].sort((a, b) => {
      const aRate = (a.wins || 0) / Math.max(1, (a.wins || 0) + (a.losses || 0));
      const bRate = (b.wins || 0) / Math.max(1, (b.wins || 0) + (b.losses || 0));
      return bRate - aRate;
    });

    const champion = sorted[0] || null;
    res.json({ success: true, champion });
  } catch (error) {
    res.json({ success: false, message: '获取擂主失败' });
  }
});

export default router;
