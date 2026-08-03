import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import prisma from '../prisma.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../../public/uploads');

const router = Router();

router.post('/upload', requireAuth, async (req, res, next) => {
  try {
    const { filename, mimeType, base64, projectId, ownerType, ownerId } = req.body;

    if (!filename || !mimeType || !base64 || !projectId || !ownerType || !ownerId) {
      return res.status(400).json({ error: 'Missing required upload parameters' });
    }

    const fileBuffer = Buffer.from(base64, 'base64');
    const size = fileBuffer.length;
    const uniqueFilename = `${Date.now()}-${filename}`;

    let fileUrl = '';

    // Check if we have a real Supabase client configured
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const isMock = !supabaseUrl || supabaseUrl.includes('your-project.supabase.co');

    if (!isMock) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
        const supabase = createClient(supabaseUrl, supabaseKey);

        const bucket = process.env.STORAGE_BUCKET || 'betaops-attachments';
        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(uniqueFilename, fileBuffer, {
            contentType: mimeType,
            upsert: true
          });

        if (error) {
          console.error('Supabase upload error, falling back to local storage:', error);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from(bucket)
            .getPublicUrl(uniqueFilename);
          fileUrl = publicUrl;
        }
      } catch (err) {
        console.error('Failed to upload to Supabase storage, falling back to local:', err);
      }
    }

    // Local fallback if no URL obtained yet
    if (!fileUrl) {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      const filePath = path.join(uploadsDir, uniqueFilename);
      fs.writeFileSync(filePath, fileBuffer);

      // Serve relative path using express static
      fileUrl = `/uploads/${uniqueFilename}`;
    }

    // Create attachment record in Postgres DB
    const attachment = await prisma.attachment.create({
      data: {
        filename,
        url: fileUrl,
        mimeType,
        size,
        ownerType,
        ownerId,
        projectId,
      }
    });

    res.status(201).json(attachment);
  } catch (error) {
    next(error);
  }
});

export default router;
