import { createFileRoute } from '@tanstack/react-router';
import { handler, json, requireRole, query, escapeRegExp } from '../server/http';
import { connectDB } from '../server/db';
import { User } from '../server/models';

/**
 * Sensitive fields that must NEVER be returned in API responses. Matches
 * adminController.SENSITIVE_FIELDS exactly.
 */
const SENSITIVE_FIELDS =
  '-password -passwordResetToken -passwordResetExpires -emailVerificationToken -emailVerificationExpires';

/**
 * GET /api/admin/users
 * Replicates adminController.getAllUsers: search ($or over username/email/
 * firstName/lastName), role filter, status switch (active/suspended/inactive),
 * pagination, and the `{ users, pagination }` response shape.
 */
export const Route = createFileRoute('/api/admin/users')({
  server: {
    handlers: {
      GET: handler(async ({ request }) => {
        await requireRole(request, ['admin']);
        await connectDB();

        const q = query(request);
        const page = Math.max(1, parseInt(q.get('page') || '', 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(q.get('limit') || '', 10) || 20));
        const skip = (page - 1) * limit;
        const search = q.get('search');
        const role = q.get('role');
        const status = q.get('status');

        // Build filter query
        const filter: Record<string, unknown> = {};

        if (search) {
          // Literal match: an unescaped term made `a+b@x.com` or `(` either
          // miss or throw a 500 out of Mongo's regex compiler.
          const safe = escapeRegExp(search);
          filter.$or = [
            { username: { $regex: safe, $options: 'i' } },
            { email: { $regex: safe, $options: 'i' } },
            { firstName: { $regex: safe, $options: 'i' } },
            { lastName: { $regex: safe, $options: 'i' } },
          ];
        }

        if (role && role !== 'all') {
          filter.role = role;
        }

        if (status) {
          switch (status) {
            case 'active':
              filter.isActive = true;
              filter.isSuspended = false;
              break;
            case 'suspended':
              filter.isSuspended = true;
              break;
            case 'inactive':
              filter.isActive = false;
              break;
          }
        }

        const users = await User.find(filter)
          .select(SENSITIVE_FIELDS)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit);

        const total = await User.countDocuments(filter);

        return json({
          users,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        });
      }),
    },
  },
});
