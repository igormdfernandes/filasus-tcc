import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import govRoutes from './routes/govRoutes';
import authRoutes from './routes/authRoutes';
import filaRoutes from './routes/filaRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Rotas (Autenticação)
app.use('/api/auth', authRoutes);

// Rotas (Mock API - Postinho de Saúde)
app.use('/api/gov', govRoutes);

// Rotas (Fila de Espera)
app.use('/api/fila', filaRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'FilaSUS API is running' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
