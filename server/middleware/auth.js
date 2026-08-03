import prisma from '../prisma.js';
import jwt from 'jsonwebtoken';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
    }

    const token = authHeader.split(' ')[1];

    // Check if we have a real Supabase client configured
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const isMock = !supabaseUrl || supabaseUrl.includes('your-project.supabase.co');

    if (!isMock) {
      const { createClient } = await import('@supabase/supabase-js');
      const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (error || !user) {
        return res.status(401).json({ error: 'Unauthorized: Invalid Supabase token' });
      }

      // Fetch or upsert user from Postgres
      let dbUser = await prisma.user.findUnique({ where: { id: user.id } });
      if (!dbUser) {
        dbUser = await prisma.user.create({
          data: {
            id: user.id,
            email: user.email,
            name: user.user_metadata?.full_name || user.email.split('@')[0],
            avatar: user.user_metadata?.avatar_url,
            role: 'OWNER',
          }
        });
      }
      req.user = dbUser;
      return next();
    }

    // MOCK MODE FALLBACK
    // Try to decode JWT or decode mock payload
    let payload = null;
    try {
      payload = jwt.decode(token);
    } catch (e) {
      // Ignore decode error
    }

    const email = payload?.email || 'demo@betaops.dev';
    let dbUser = await prisma.user.findUnique({ where: { email } });

    if (!dbUser) {
      // Fallback to any user
      dbUser = await prisma.user.findFirst({
        where: { email: { contains: 'demo' } }
      });
    }

    if (!dbUser) {
      // Create demo user if none exists
      dbUser = await prisma.user.create({
        data: {
          id: payload?.sub || 'demo-user-id',
          email,
          name: payload?.name || 'Demo User',
          role: 'OWNER',
        }
      });
    }

    req.user = dbUser;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    res.status(401).json({ error: 'Unauthorized: Auth processing failed' });
  }
};
