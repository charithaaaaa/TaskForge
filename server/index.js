const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 5001;
const JWT_SECRET = 'your_jwt_secret_should_be_long_and_random';

// --- Middleware ---
app.use(cors());
app.use(express.json());

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.sendStatus(403);
    req.user = payload.user;
    next();
  });
};

// --- Database Connection Setup ---
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// --- API Endpoints ---

// Public Endpoints
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const newUser = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
      [email, passwordHash]
    );
    res.status(201).json(newUser.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (user.rows.length === 0) {
      return res.status(401).send("Invalid credentials");
    }
    const isPasswordValid = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!isPasswordValid) {
      return res.status(401).send("Invalid credentials");
    }
    const token = jwt.sign({ user: { id: user.rows[0].id } }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

app.get('/api/public-boards/:boardId', async (req, res) => {
    try {
      const { boardId } = req.params;
      const board = await pool.query(
        "SELECT * FROM boards WHERE id = $1 AND is_public = true",
        [boardId]
      );
      if (board.rows.length === 0) {
        return res.status(404).send("Public board not found.");
      }
      res.json(board.rows[0]);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

app.get('/api/public-boards/:boardId/lists', async (req, res) => {
    try {
      const { boardId } = req.params;
      const board = await pool.query("SELECT is_public FROM boards WHERE id = $1", [boardId]);
      if (board.rows.length === 0 || !board.rows[0].is_public) {
        return res.status(403).send("This board is not public.");
      }
      const lists = await pool.query("SELECT * FROM lists WHERE board_id = $1 ORDER BY position", [boardId]);
      res.json(lists.rows);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

app.get('/api/public-lists/:listId/cards', async (req, res) => {
    try {
      const { listId } = req.params;
      const cards = await pool.query(
        `SELECT c.* FROM cards c 
         JOIN lists l ON c.list_id = l.id
         JOIN boards b ON l.board_id = b.id
         WHERE c.list_id = $1 AND b.is_public = true 
         ORDER BY c.position`,
        [listId]
      );
      res.json(cards.rows);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

// Protected Endpoints
app.get('/api/profile-stats', authenticateToken, async (req, res) => {
    try {
      const userEmailRes = await pool.query("SELECT email FROM users WHERE id = $1", [req.user.id]);
      const boardCountRes = await pool.query("SELECT COUNT(*) FROM boards WHERE user_id = $1", [req.user.id]);
      const profileData = {
        email: userEmailRes.rows[0].email,
        board_count: parseInt(boardCountRes.rows[0].count, 10)
      };
      res.json(profileData);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});


// Boards API
app.get('/api/boards', authenticateToken, async (req, res) => {
  try {
    const allBoards = await pool.query("SELECT * FROM boards WHERE user_id = $1", [req.user.id]);
    res.json(allBoards.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.get('/api/boards/:boardId', authenticateToken, async (req, res) => {
    try {
      const { boardId } = req.params;
      const board = await pool.query(
        "SELECT * FROM boards WHERE id = $1 AND user_id = $2",
        [boardId, req.user.id]
      );
      if (board.rows.length === 0) {
        return res.status(404).send("Board not found.");
      }
      res.json(board.rows[0]);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

app.post('/api/boards', authenticateToken, async (req, res) => {
  try {
    const { name, is_public } = req.body;
    const newBoard = await pool.query(
      "INSERT INTO boards (name, user_id, is_public) VALUES ($1, $2, $3) RETURNING *",
      [name, req.user.id, is_public || false]
    );
    res.json(newBoard.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.put('/api/boards/:boardId', authenticateToken, async (req, res) => {
    try {
      const { boardId } = req.params;
      const { name, is_public } = req.body;
      const updatedBoard = await pool.query(
        "UPDATE boards SET name = $1, is_public = $2 WHERE id = $3 AND user_id = $4 RETURNING *",
        [name, is_public, boardId, req.user.id]
      );
      if (updatedBoard.rows.length === 0) {
        return res.status(404).send("Board not found or user not authorized.");
      }
      res.json(updatedBoard.rows[0]);
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

app.delete('/api/boards/:boardId', authenticateToken, async (req, res) => {
    try {
      const { boardId } = req.params;
      await pool.query("DELETE FROM boards WHERE id = $1 AND user_id = $2", [boardId, req.user.id]);
      res.json({ msg: "Board deleted successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

app.put('/api/boards/:boardId/update-order', authenticateToken, async (req, res) => {
    try {
      const { lists } = req.body;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const [listIndex, list] of lists.entries()) {
          await client.query('UPDATE lists SET position = $1 WHERE id = $2', [listIndex, list.id]);
          for (const [cardIndex, card] of list.cards.entries()) {
            await client.query('UPDATE cards SET position = $1, list_id = $2 WHERE id = $3', [cardIndex, list.id, card.id]);
          }
        }
        await client.query('COMMIT');
        res.send("Board order updated successfully.");
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

// Lists API
app.get('/api/boards/:boardId/lists', authenticateToken, async (req, res) => {
  try {
    const { boardId } = req.params;
    const lists = await pool.query("SELECT * FROM lists WHERE board_id = $1 ORDER BY position", [boardId]);
    res.json(lists.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.post('/api/boards/:boardId/lists', authenticateToken, async (req, res) => {
  try {
    const { boardId } = req.params;
    const { title } = req.body;
    const newList = await pool.query(
      "INSERT INTO lists (title, board_id) VALUES ($1, $2) RETURNING *",
      [title, boardId]
    );
    res.json(newList.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

app.delete('/api/lists/:listId', authenticateToken, async (req, res) => {
    try {
      const { listId } = req.params;
      const listRes = await pool.query(
        "SELECT l.id FROM lists l JOIN boards b ON l.board_id = b.id WHERE l.id = $1 AND b.user_id = $2",
        [listId, req.user.id]
      );
      if (listRes.rows.length === 0) {
        return res.status(403).send("Forbidden: You do not own this list.");
      }
      await pool.query("DELETE FROM lists WHERE id = $1", [listId]);
      res.json({ msg: "List deleted successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});

// Cards API
app.get('/api/lists/:listId/cards', authenticateToken, async (req, res) => {
    try {
        const { listId } = req.params;
        const cards = await pool.query("SELECT * FROM cards WHERE list_id = $1 ORDER BY position", [listId]);
        res.json(cards.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

app.post('/api/lists/:listId/cards', authenticateToken, async (req, res) => {
    try {
        const { listId } = req.params;
        const { content } = req.body;
        const newCard = await pool.query(
            "INSERT INTO cards (content, list_id) VALUES ($1, $2) RETURNING *",
            [content, listId]
        );
        res.json(newCard.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).send("Server Error");
    }
});

app.delete('/api/cards/:cardId', authenticateToken, async (req, res) => {
    try {
      const { cardId } = req.params;
      const cardRes = await pool.query(
        "SELECT c.id FROM cards c JOIN lists l ON c.list_id = l.id JOIN boards b ON l.board_id = b.id WHERE c.id = $1 AND b.user_id = $2",
        [cardId, req.user.id]
      );
      if (cardRes.rows.length === 0) {
        return res.status(403).send("Forbidden: You do not own this card.");
      }
      await pool.query("DELETE FROM cards WHERE id = $1", [cardId]);
      res.json({ msg: "Card deleted successfully" });
    } catch (err) {
      console.error(err.message);
      res.status(500).send("Server Error");
    }
});


app.get('/', (req, res) => res.send('Hello from the TaskForge API!'));
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));