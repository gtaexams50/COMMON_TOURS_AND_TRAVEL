import { Router } from 'express';
import { sendSuccess } from '../utils/api-response.js';

const router = Router();

router.get('/', (req, res) => {
  return sendSuccess(res, {
    message: 'API is healthy',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
