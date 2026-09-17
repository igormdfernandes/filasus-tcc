import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import govRoutes from './routes/govRoutes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Rotas (Mock API - Postinho de Saúde)
app.use('/api/gov', govRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'FilaSUS API is running' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
