import { createFileRoute } from '@tanstack/react-router';
import mongoose from 'mongoose';
import { handler, error } from '../server/http';
import { getAvatarBucket } from '../server/db';

/**
 * GET /api/users/avatar/$id — stream an avatar image out of GridFS.
 * Public (avatars are shown wherever a user appears). The client's Avatar
 * component points here when profileImage is a 24-hex GridFS id.
 */
const SAFE_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

export const Route = createFileRoute('/api/users/avatar/$id')({
  server: {
    handlers: {
      GET: handler(async ({ params }) => {
        if (!/^[0-9a-fA-F]{24}$/.test(params.id)) return error(400, 'Invalid avatar id');
        const _id = new mongoose.Types.ObjectId(params.id);
        const bucket = await getAvatarBucket();

        const files = await bucket.find({ _id }).toArray();
        if (!files.length) return error(404, 'Avatar not found');

        const chunks: Buffer[] = [];
        await new Promise<void>((resolve, reject) => {
          bucket
            .openDownloadStream(_id)
            .on('data', (c: Buffer) => chunks.push(c))
            .on('end', () => resolve())
            .on('error', reject);
        });

        // Files stored before uploads were restricted to raster types may carry
        // any `image/*` type the uploader claimed, SVG included. Never serve
        // those as a document this origin would execute.
        const stored = files[0].contentType ?? '';
        const contentType = SAFE_IMAGE_TYPES.includes(stored) ? stored : 'application/octet-stream';

        return new Response(Buffer.concat(chunks), {
          status: 200,
          headers: {
            'content-type': contentType,
            'x-content-type-options': 'nosniff',
            'cache-control': 'public, max-age=86400',
          },
        });
      }),
    },
  },
});
