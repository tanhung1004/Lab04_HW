import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.json({ serverTime: Date.now() });
});

export default router;
