import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Sync user session to local PostgreSQL table
router.post('/sync', requireAuth, async (req, res) => {
  try {
    // req.user is already populated, verified, and upserted by requireAuth middleware!
    res.status(200).json({
      message: 'User sync successful',
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        role: req.user.role,
        avatar: req.user.avatar,
      }
    });
  } catch (error) {
    console.error('Error in auth sync:', error);
    res.status(500).json({ error: 'Failed to sync user session' });
  }
});

export default router;
