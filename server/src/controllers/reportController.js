/**
 * Controllers for MongoDB-backed Saved Reports CRUD endpoints.
 * All operations strictly enforce ownership using req.user.id from the verified session.
 */

import { SavedReport } from '../models/SavedReport.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeReport(doc) {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    id: String(obj._id),
    userId: obj.userId ? String(obj.userId) : undefined,
    reportName: obj.reportName,
    inputs: obj.inputs,
    calculations: obj.calculations,
    details: obj.details,
    nakshatra_name: obj.nakshatra_name,
    vaaram_note: obj.vaaram_note,
    tarabalam: obj.tarabalam,
    recommendations: obj.recommendations,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export async function createReport(req, res) {
  try {
    // Always bind ownership to the authenticated session user, ignoring any client-supplied userId
    const created = await SavedReport.create({
      ...req.validatedReport,
      userId: req.user.id,
    });
    return res.status(201).json({
      report: serializeReport(created),
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to save calculation report to database.',
    });
  }
}

export async function listReports(req, res) {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const sortParam = req.query.sort === 'oldest' ? 'oldest' : 'newest';
    const sortOrder = sortParam === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const filter = { userId: req.user.id };
    if (q.length > 0) {
      filter.reportName = { $regex: escapeRegex(q), $options: 'i' };
    }

    const docs = await SavedReport.find(filter).sort(sortOrder).lean();
    const reports = docs.map(serializeReport);

    return res.status(200).json({
      reports,
      total: reports.length,
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to retrieve saved reports from database.',
    });
  }
}

export async function getReportById(req, res) {
  try {
    const doc = await SavedReport.findOne({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();
    if (!doc) {
      return res.status(404).json({ detail: 'Saved report not found.' });
    }
    return res.status(200).json({
      report: serializeReport(doc),
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to retrieve saved report.',
    });
  }
}

export async function renameReport(req, res) {
  try {
    const doc = await SavedReport.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: { reportName: req.validatedRename.reportName } },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    if (!doc) {
      return res.status(404).json({ detail: 'Saved report not found.' });
    }
    return res.status(200).json({
      report: serializeReport(doc),
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to rename saved report.',
    });
  }
}

export async function deleteReport(req, res) {
  try {
    const doc = await SavedReport.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    }).lean();
    if (!doc) {
      return res.status(404).json({ detail: 'Saved report not found.' });
    }
    return res.status(200).json({
      deleted: true,
      id: String(doc._id),
    });
  } catch {
    return res.status(500).json({
      detail: 'Failed to delete saved report.',
    });
  }
}
