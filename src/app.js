import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { rateLimiter } from './middlewares/rateLimit.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(compression());

// Apply limiter only to auth routes (as requested)
app.use('/auth', rateLimiter);

app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

app.get('/health', (_, res) => res.json({ ok: true }));

app.use(notFound);
app.use(errorHandler);

export default app;
