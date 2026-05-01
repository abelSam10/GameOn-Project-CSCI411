import dotenv from 'dotenv';
dotenv.config();

import type { Request, Response } from 'express';
import express from 'express';
import cors from 'cors';
import path from 'path';
import bcrypt from 'bcryptjs';
import { pool, connectMongoDB } from './db';
import { Message, Invite } from './models';
import { Console } from 'console';

const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// HELPER FUNCTIONS
// ============================================================

const getUserName = async (userId: string): Promise<string> => {
  const result = await pool.query('SELECT first_name, last_name FROM users WHERE user_id = $1', [userId]);
  if (result.rows.length === 0) {
    throw new Error('User not found');
  }
  const { first_name, last_name } = result.rows[0];
  return `${first_name} ${last_name}`;
};

// ============================================================
// HEALTH
// ============================================================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'GameOn API is running' });
});

// ============================================================
// AUTH
// ============================================================

app.post('/api/auth/register', async (req: Request, res: Response) => {
  const { first_name, last_name, email, password, role = 'player', skill_level } = req.body;
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ error: 'first_name, last_name, email, and password are required' });
  }
  try {
    const password_hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING user_id, first_name, last_name, email, role`,
      [first_name, last_name, email, password_hash, role]
    );
    return res.status(201).json({ success: true, user: result.rows[0] });
  } catch (err: any) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already in use' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    return res.json({
      success: true,
      user: {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// USER SEARCH
// ============================================================

app.get('/api/users/search', async (req: Request, res: Response) => {
  const query = (req.query.q as string | undefined)?.trim();
  if (!query) {
    return res.status(400).json({ error: 'Query parameter q is required' });
  }
  try {
    const term = `%${query.toLowerCase()}%`;
    const result = await pool.query(
      `SELECT user_id, first_name, last_name, email
       FROM users
       WHERE lower(first_name || ' ' || last_name) LIKE $1
          OR lower(email) LIKE $1
       ORDER BY first_name, last_name
       LIMIT 20`,
      [term]
    );
    return res.json(result.rows.map((row) => ({
      user_id: row.user_id,
      first_name: row.first_name,
      last_name: row.last_name,
      email: row.email,
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id — get user profile
app.get('/api/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT user_id, first_name, last_name, email, role, phone, profile_pic_url, bio, skill_level, created_at
       FROM users
       WHERE user_id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    const user = result.rows[0];
    
    // Get user's sports
    const sportsResult = await pool.query(
      `SELECT s.sport_name
       FROM user_sports us
       JOIN sports s ON us.sport_id = s.sport_id
       WHERE us.user_id = $1
       ORDER BY s.sport_name`,
      [id]
    );
    
    // Get user's positions
    const positionsResult = await pool.query(
      `SELECT p.position_name
       FROM user_positions up
       JOIN positions p ON up.position_id = p.position_id
       WHERE up.user_id = $1
       ORDER BY p.position_name`,
      [id]
    );
    
    // Get followers count
    const followersResult = await pool.query(
      'SELECT COUNT(*) as count FROM followers WHERE following_id = $1',
      [id]
    );
    
    // Get following count
    const followingResult = await pool.query(
      'SELECT COUNT(*) as count FROM followers WHERE follower_id = $1',
      [id]
    );
    
    return res.json({
      user_id: user.user_id,
      name: `${user.first_name} ${user.last_name}`,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      profile_pic_url: user.profile_pic_url,
      bio: user.bio,
      skill_level: user.skill_level,
      sports: sportsResult.rows.map(r => r.sport_name),
      positions: positionsResult.rows.map(r => r.position_name),
      followers: parseInt(followersResult.rows[0].count),
      following: parseInt(followingResult.rows[0].count),
      created_at: user.created_at,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id/games — get user's game history
app.get('/api/users/:id/games', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT g.game_id, s.sport_name, g.scheduled_time, g.status,
              CASE WHEN gp.team_id IS NOT NULL THEN t.score ELSE NULL END as team_score,
              gr.winning_team_id, t.team_id = gr.winning_team_id as won
       FROM game_players gp
       JOIN games g ON gp.game_id = g.game_id
       JOIN sports s ON g.sport_id = s.sport_id
       LEFT JOIN teams t ON gp.team_id = t.team_id
       LEFT JOIN game_results gr ON g.game_id = gr.game_id
       WHERE gp.user_id = $1 AND g.status IN ('completed', 'cancelled')
       ORDER BY g.scheduled_time DESC
       LIMIT 20`,
      [id]
    );
    
    return res.json(result.rows.map(row => ({
      game_id: row.game_id,
      sport: row.sport_name,
      date: row.scheduled_time,
      result: row.status === 'cancelled' ? 'Cancelled' : (row.won ? 'Won' : 'Lost'),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/:id/stats — get user's stats
app.get('/api/users/:id/stats', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    // Get total games played
    const gamesResult = await pool.query(
      `SELECT COUNT(*) as total_games
       FROM game_players gp
       JOIN games g ON gp.game_id = g.game_id
       WHERE gp.user_id = $1 AND g.status = 'completed'`,
      [id]
    );
    
    const totalGames = parseInt(gamesResult.rows[0].total_games);
    
    // Get wins (assuming user was on winning team)
    const winsResult = await pool.query(
      `SELECT COUNT(*) as wins
       FROM game_players gp
       JOIN games g ON gp.game_id = g.game_id
       JOIN game_results gr ON g.game_id = gr.game_id
       WHERE gp.user_id = $1 AND g.status = 'completed' AND gp.team_id = gr.winning_team_id`,
      [id]
    );
    
    const wins = parseInt(winsResult.rows[0].wins);
    const losses = totalGames - wins;
    const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 1000) / 10 : 0; // One decimal place
    
    return res.json({
      gamesPlayed: totalGames,
      wins: wins,
      losses: losses,
      winRate: winRate,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/users/:id — update user profile
app.put('/api/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { bio } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users SET bio = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 RETURNING user_id`,
      [bio, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// SPORTS (supporting data)
// ============================================================

app.get('/api/sports', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT sport_id, sport_name FROM sports ORDER BY sport_name');
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// LOCATIONS (supporting data)
// ============================================================

app.get('/api/locations', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT location_id, name, address, latitude, longitude FROM locations ORDER BY name'
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// GAMES
// ============================================================

// GET /api/games/my/:userId — must come before /api/games/:id
app.get('/api/games/my/:userId', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      `SELECT g.game_id, s.sport_name, l.name AS location_name, l.address,
              g.status, g.scheduled_time, g.max_players, g.current_players,
              g.skill_level_req
       FROM game_players gp
       JOIN games g ON gp.game_id = g.game_id
       JOIN sports s ON g.sport_id = s.sport_id
       JOIN locations l ON g.location_id = l.location_id
       WHERE gp.user_id = $1 AND g.status != 'cancelled'
       ORDER BY g.scheduled_time ASC`,
      [userId]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/games — browse with optional filters
app.get('/api/games', async (req: Request, res: Response) => {
  const { sport_name, status, skill_level_req, date_from, date_to } = req.query;
  try {
    let query = 'SELECT * FROM vw_active_games WHERE 1=1';
    const params: any[] = [];
    let idx = 1;
    if (sport_name) { query += ` AND sport_name = $${idx++}`; params.push(sport_name); }
    if (status) { query += ` AND status = $${idx++}`; params.push(status); }
    if (skill_level_req) { query += ` AND skill_level_req = $${idx++}`; params.push(skill_level_req); }
    if (date_from) { query += ` AND scheduled_time >= $${idx++}`; params.push(date_from); }
    if (date_to) { query += ` AND scheduled_time <= $${idx++}`; params.push(date_to); }
    query += ' ORDER BY scheduled_time ASC';
    const result = await pool.query(query, params);
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/games/:id — single game with player list
app.get('/api/games/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const gameResult = await pool.query(
      `SELECT g.game_id, s.sport_name, l.name AS location_name, l.address,
              g.status, g.scheduled_time, g.max_players, g.current_players,
              g.skill_level_req, g.created_by,
              u.first_name || ' ' || u.last_name AS created_by_name
       FROM games g
       JOIN sports s ON g.sport_id = s.sport_id
       JOIN locations l ON g.location_id = l.location_id
       JOIN users u ON g.created_by = u.user_id
       WHERE g.game_id = $1`,
      [id]
    );
    if (gameResult.rows.length === 0) {
      return res.status(404).json({ error: 'Game not found' });
    }
    const playersResult = await pool.query(
      `SELECT u.user_id, u.first_name || ' ' || u.last_name AS full_name, u.skill_level
       FROM game_players gp
       JOIN users u ON gp.user_id = u.user_id
       WHERE gp.game_id = $1 AND gp.status != 'left'`,
      [id]
    );
    return res.json({ ...gameResult.rows[0], players: playersResult.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/games — create game
app.post('/api/games', async (req: Request, res: Response) => {
  const { sport_id, location_id, created_by, scheduled_time, max_players, skill_level_req } = req.body;
  if (!sport_id || !location_id || !created_by || !scheduled_time || !max_players) {
    return res.status(400).json({ error: 'sport_id, location_id, created_by, scheduled_time, and max_players are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO games (sport_id, location_id, created_by, scheduled_time, max_players, skill_level_req)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING game_id`,
      [sport_id, location_id, created_by, scheduled_time, max_players, skill_level_req || 'any']
    );
    return res.status(201).json({ success: true, game_id: result.rows[0].game_id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/games/:id — update game
app.put('/api/games/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { scheduled_time, max_players, skill_level_req, status } = req.body;
  try {
    await pool.query(
      `UPDATE games SET
         scheduled_time = COALESCE($1, scheduled_time),
         max_players    = COALESCE($2, max_players),
         skill_level_req = COALESCE($3, skill_level_req),
         status          = COALESCE($4, status)
       WHERE game_id = $5`,
      [scheduled_time || null, max_players || null, skill_level_req || null, status || null, id]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/games/:id — soft delete (cancel)
app.delete('/api/games/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.query(`UPDATE games SET status = 'cancelled' WHERE game_id = $1`, [id]);
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/games/:id/join
app.post('/api/games/:id/join', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });
  try {
    await pool.query(
      `INSERT INTO game_players (game_id, user_id) VALUES ($1, $2)`,
      [id, user_id]
    );
    await pool.query(
      `UPDATE games SET current_players = current_players + 1 WHERE game_id = $1`,
      [id]
    );
    return res.status(201).json({ success: true });
  } catch (err: any) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Already joined this game' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/games/:id/leave
app.delete('/api/games/:id/leave', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });
  try {
    const result = await pool.query(
      `DELETE FROM game_players WHERE game_id = $1 AND user_id = $2`,
      [id, user_id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Not joined in this game' });
    }
    await pool.query(
      `UPDATE games SET current_players = GREATEST(current_players - 1, 0) WHERE game_id = $1`,
      [id]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// CLUBS
// ============================================================

// GET /api/clubs — browse with optional sport filter
app.get('/api/clubs', async (req: Request, res: Response) => {
  const { sport_name } = req.query;
  try {
    let query = 'SELECT * FROM vw_club_overview WHERE 1=1';
    const params: any[] = [];
    if (sport_name) { query += ' AND sport_name = $1'; params.push(sport_name); }
    query += ' ORDER BY club_name ASC';
    const result = await pool.query(query, params);
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/clubs/my/:userId — clubs the user is a member of (must come before /api/clubs/:id)
app.get('/api/clubs/my/:userId', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const result = await pool.query(
      `SELECT c.club_id, c.club_name, s.sport_name, c.city, c.state,
              c.description, c.founded_year, cm.member_role
       FROM club_members cm
       JOIN clubs c ON cm.club_id = c.club_id
       JOIN sports s ON c.sport_id = s.sport_id
       WHERE cm.user_id = $1
       ORDER BY c.club_name ASC`,
      [userId]
    );
    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/clubs/:id — club detail with members
app.get('/api/clubs/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const clubResult = await pool.query(
      `SELECT c.club_id, c.club_name, s.sport_name, c.city, c.state,
              c.description, c.founded_year
       FROM clubs c
       JOIN sports s ON c.sport_id = s.sport_id
       WHERE c.club_id = $1`,
      [id]
    );
    if (clubResult.rows.length === 0) {
      return res.status(404).json({ error: 'Club not found' });
    }
    const membersResult = await pool.query(
      `SELECT u.user_id, u.first_name || ' ' || u.last_name AS full_name,
              cm.member_role, cm.joined_date
       FROM club_members cm
       JOIN users u ON cm.user_id = u.user_id
       WHERE cm.club_id = $1
       ORDER BY cm.joined_date ASC`,
      [id]
    );
    return res.json({ ...clubResult.rows[0], members: membersResult.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clubs — create club
app.post('/api/clubs', async (req: Request, res: Response) => {
  const { club_name, sport_id, city, state, description, founded_year } = req.body;
  if (!club_name || !sport_id) {
    return res.status(400).json({ error: 'club_name and sport_id are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO clubs (club_name, sport_id, city, state, description, founded_year)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING club_id`,
      [club_name, sport_id, city || null, state || null, description || null, founded_year || null]
    );
    return res.status(201).json({ success: true, club_id: result.rows[0].club_id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/clubs/:id — update club
app.put('/api/clubs/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { club_name, city, state, description, founded_year } = req.body;
  try {
    await pool.query(
      `UPDATE clubs SET
         club_name    = COALESCE($1, club_name),
         city         = COALESCE($2, city),
         state        = COALESCE($3, state),
         description  = COALESCE($4, description),
         founded_year = COALESCE($5, founded_year)
       WHERE club_id = $6`,
      [club_name || null, city || null, state || null, description || null, founded_year || null, id]
    );
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/clubs/:id
app.delete('/api/clubs/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM clubs WHERE club_id = $1', [id]);
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/clubs/:id/join
app.post('/api/clubs/:id/join', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });
  try {
    await pool.query(
      `INSERT INTO club_members (club_id, user_id) VALUES ($1, $2)`,
      [id, user_id]
    );
    return res.status(201).json({ success: true });
  } catch (err: any) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Already a member of this club' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/clubs/:id/leave
app.delete('/api/clubs/:id/leave', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });
  try {
    const result = await pool.query(
      `DELETE FROM club_members WHERE club_id = $1 AND user_id = $2`,
      [id, user_id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Not a member of this club' });
    }
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// MESSAGES
// ============================================================

// GET /api/messages/:userId/conversations — get all unique conversations for a user
app.get('/api/messages/:userId/conversations', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    // Get unique conversation partners and last message for each
    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { receiver: userId }],
        },
      },
      {
        $addFields: {
          otherUser: {
            $cond: [{ $eq: ['$sender', userId] }, '$receiver', '$sender'],
          },
          otherUserName: {
            $cond: [
              { $eq: ['$sender', userId] },
              { $ifNull: ['$receiverName', '$receiver'] },
              { $ifNull: ['$senderName', '$sender'] },
            ],
          },
        },
      },
      {
        $sort: { sentDateTime: -1 },
      },
      {
        $group: {
          _id: '$otherUser',
          otherUserName: { $first: '$otherUserName' },
          lastMessage: { $first: '$message' },
          lastMessageTime: { $first: '$sentDateTime' },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$receiver', userId] },
                    { $eq: ['$isRead', false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $sort: { lastMessageTime: -1 },
      },
    ]);
    return res.json(conversations);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/messages/:userId/:otherUserId — get conversation between two users
app.get('/api/messages/:userId/:otherUserId', async (req: Request, res: Response) => {
  const { userId, otherUserId } = req.params;
  try {
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherUserId },
        { sender: otherUserId, receiver: userId },
      ],
    }).sort({ sentDateTime: 1 });
    return res.json(messages);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/messages/:userId/unread-count — get total unread messages and invites count
app.get('/api/messages/:userId/unread-count', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const [messageCount, inviteCount] = await Promise.all([
      Message.countDocuments({ receiver: userId, isRead: false }),
      Invite.countDocuments({ receiver: userId, isRead: false }),
    ]);
    return res.json({ unreadCount: messageCount + inviteCount });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/messages — send a message
app.post('/api/messages', async (req: Request, res: Response) => {
  const { sender, receiver, message } = req.body;
  if (!sender || !receiver || !message) {
    return res.status(400).json({ error: 'sender, receiver, and message are required' });
  }
  try {
    const [senderName, receiverName] = await Promise.all([
      getUserName(sender),
      getUserName(receiver),
    ]);
    const newMessage = new Message({
      sender,
      receiver,
      senderName,
      receiverName,
      message,
      isRead: false,
      sentDateTime: new Date(),
    });
    await newMessage.save();
    return res.status(201).json(newMessage);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/messages/:id/read — mark message as read
app.put('/api/messages/:id/read', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await Message.findByIdAndUpdate(id, { isRead: true }, { new: true });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/messages/read-conversation/:userId/:otherUserId — mark all messages in conversation as read
app.put('/api/messages/read-conversation/:userId/:otherUserId', async (req: Request, res: Response) => {
  const { userId, otherUserId } = req.params;
  try {
    await Message.updateMany(
      { sender: otherUserId, receiver: userId, isRead: false },
      { isRead: true }
    );
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// INVITES
// ============================================================

// GET /api/invites/:userId — get all invites for a user
app.get('/api/invites/:userId', async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { status } = req.query;
  try {
    let filter: any = { receiver: userId };
    if (status) {
      filter.response = status;
    }
    const invites = await Invite.find(filter).sort({ sentDateTime: -1 });
    return res.json(invites);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/invites/:userId/unread — get unread invites for a user
app.get('/api/invites/:userId/unread', async (req: Request, res: Response) => {
  const { userId } = req.params;
  try {
    const invites = await Invite.find({ receiver: userId, isRead: false }).sort({ sentDateTime: -1 });
    return res.json(invites);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/invites — send a game invite
app.post('/api/invites', async (req: Request, res: Response) => {
  const { gameId, sender, receiver, message } = req.body;
  if (!gameId || !sender || !receiver || !message) {
    return res.status(400).json({ error: 'gameId, sender, receiver, and message are required' });
  }
  try {
    const [senderName, receiverName] = await Promise.all([
      getUserName(sender),
      getUserName(receiver),
    ]);
    const newInvite = new Invite({
      gameId,
      sender,
      receiver,
      senderName,
      receiverName,
      message,
      isRead: false,
      sentDateTime: new Date(),
      response: 'pending',
    });
    await newInvite.save();
    return res.status(201).json(newInvite);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/invites/:id/read — mark invite as read
app.put('/api/invites/:id/read', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await Invite.findByIdAndUpdate(id, { isRead: true }, { new: true });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/invites/:id/respond — respond to a game invite
app.put('/api/invites/:id/respond', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { response } = req.body;
  if (!['accepted', 'declined'].includes(response)) {
    return res.status(400).json({ error: 'response must be "accepted" or "declined"' });
  }
  try {
    const invite = await Invite.findByIdAndUpdate(
      id,
      { response, isRead: true },
      { new: true }
    );
    return res.json(invite);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// ============================================================
// STATIC FILES (production)
// ============================================================

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..');
  app.use(express.static(clientDist));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ============================================================
// START
// ============================================================

const port = Number(process.env.PORT || 4000);

// Initialize MongoDB connection before starting server
connectMongoDB().then(() => {
  app.listen(port, () => {
    console.log(`GameOn API server started on http://localhost:${port}`);
  });
}).catch((err) => {
  console.error('Failed to start server due to MongoDB connection error:', err);
  process.exit(1);
});
