/**
 * Administrator-only controllers for user account management and system overview.
 */

import { User, serializeUser } from '../models/User.js';
import { SavedReport } from '../models/SavedReport.js';

export async function getAdminOverview(req, res) {
  try {
    const [totalUsers, activeUsers, inactiveUsers, totalReports] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'inactive' }),
      SavedReport.countDocuments(),
    ]);

    return res.status(200).json({
      stats: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalReports,
      },
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to load administrator overview statistics.',
    });
  }
}

export async function listUsers(req, res) {
  try {
    const users = await User.find({}).sort({ createdAt: -1 }).lean();
    const reportCounts = await SavedReport.aggregate([
      { $match: { userId: { $exists: true, $ne: null } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(
      reportCounts.map((entry) => [String(entry._id), entry.count])
    );

    const enrichedUsers = users.map((doc) => {
      const safe = serializeUser(doc);
      return {
        ...safe,
        reportCount: countMap.get(safe.id) || 0,
      };
    });

    return res.status(200).json({
      users: enrichedUsers,
      total: enrichedUsers.length,
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to retrieve user accounts.',
    });
  }
}

export async function updateUserStatus(req, res) {
  const { id } = req.params;
  const status = req.body?.status;

  if (status !== 'active' && status !== 'inactive') {
    return res.status(422).json({
      detail: 'Status must be either "active" or "inactive".',
    });
  }

  if (String(id) === String(req.user.id) && status === 'inactive') {
    return res.status(400).json({
      detail: 'You cannot deactivate your own currently signed-in administrator account.',
    });
  }

  try {
    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ detail: 'User account not found.' });
    }

    const reportCount = await SavedReport.countDocuments({ userId: updated._id });

    return res.status(200).json({
      user: {
        ...serializeUser(updated),
        reportCount,
      },
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to update user account status.',
    });
  }
}
