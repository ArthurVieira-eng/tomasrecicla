import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Banco de dados com a sua senha salva
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root', 
  password: process.env.DB_PASSWORD || '342170', 
  database: process.env.DB_DATABASE || 'tomas_recicla',
  waitForConnections: true,
  connectionLimit: 10
});

// Rota de Login
app.post('/api/login', async (req, res) => {
  const { email, senha } = req.body;
  try {
    const [rows]: any = await pool.query('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email, senha]);
    if (rows.length > 0) {
      return res.json({ sucesso: true, usuario: rows[0] });
    }
    return res.status(401).json({ sucesso: false, mensagem: 'Credenciais inválidas' });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro interno no servidor' });
  }
});

// Buscar Descartes Ativos
app.get('/api/descartes', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, tipo, CAST(peso AS FLOAT) as peso, ap, 
             coletado, CAST(latitude AS FLOAT) as latitude, CAST(longitude AS FLOAT) as longitude 
      FROM descartes 
      WHERE coletado = 0 OR data_coleta > NOW() - INTERVAL 1 DAY
      ORDER BY id DESC
    `);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao buscar descartes' });
  }
});

// Criar Novo Descarte
app.post('/api/descartes', async (req, res) => {
  const { tipo, peso, ap, latitude, longitude } = req.body;
  try {
    await pool.query(
      'INSERT INTO descartes (tipo, peso, ap, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
      [tipo, peso, ap, latitude, longitude]
    );
    return res.status(201).json({ sucesso: true });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao criar descarte' });
  }
});

// Recolher Lixo
app.put('/api/descartes/:id/recolher', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('UPDATE descartes SET coletado = 1, data_coleta = NOW() WHERE id = ?', [id]);
    return res.json({ sucesso: true });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao atualizar descarte' });
  }
});

// Criar Usuário (Cadastro)
app.post('/api/usuarios', async (req, res) => {
  const { nome, email, senha, tipo, detalhe, latitude, longitude } = req.body;
  try {
    await pool.query(
      'INSERT INTO usuarios (nome, email, senha, tipo, detalhe, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nome, email, senha, tipo, detalhe, latitude, longitude]
    );
    return res.status(201).json({ sucesso: true });
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao cadastrar usuário' });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Backend rodando na porta ${PORT} 🚀`));