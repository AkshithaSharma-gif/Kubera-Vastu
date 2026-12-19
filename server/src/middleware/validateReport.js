/**
 * Validation middleware for Saved Report endpoints.
 */

import mongoose from 'mongoose';
import { getDatabaseStatus } from '../config/db.js';

export function requireDatabase(req, res, next) {
  const status = getDatabaseStatus();
  if (!status.connected) {
    return res.status(503).json({
      detail: status.configured
        ? 'Database is currently unavailable. Please check your MongoDB Atlas connection.'
        : 'MongoDB Atlas is not configured. Set MONGODB_URI in the backend .env file to enable Saved Reports.',
      database: status,
    });
  }
  return next();
}

export function validateObjectIdParam(req, res, next) {
  const { id } = req.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      detail: 'Invalid report ID format.',
    });
  }
  return next();
}

function validateReportNameValue(rawName, errors) {
  if (typeof rawName !== 'string') {
    errors.push({ field: 'reportName', msg: 'Report name must be a string.' });
    return null;
  }
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    errors.push({ field: 'reportName', msg: 'Report name is required.' });
    return null;
  }
  if (trimmed.length > 120) {
    errors.push({
      field: 'reportName',
      msg: 'Report name must be 120 characters or fewer.',
    });
    return null;
  }
  return trimmed;
}

export function validateCreateReport(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(422).json({ detail: 'Request body must be a JSON object.' });
  }

  const errors = [];
  const reportName = validateReportNameValue(body.reportName, errors);

  const snapshot = body.snapshot && typeof body.snapshot === 'object' ? body.snapshot : body;
  const { inputs, calculations, details, nakshatra_name } = snapshot;

  if (!inputs || typeof inputs !== 'object') {
    errors.push({ field: 'inputs', msg: 'Calculation inputs snapshot is required.' });
  } else {
    for (const dim of ['length', 'breadth', 'height']) {
      if (typeof inputs[dim] !== 'number' || !Number.isFinite(inputs[dim]) || inputs[dim] <= 0) {
        errors.push({ field: `inputs.${dim}`, msg: `inputs.${dim} must be a positive number.` });
      }
    }
    if (!Number.isInteger(inputs.nakshatra) || inputs.nakshatra < 1 || inputs.nakshatra > 27) {
      errors.push({ field: 'inputs.nakshatra', msg: 'inputs.nakshatra must be an integer between 1 and 27.' });
    }
  }

  if (!calculations || typeof calculations !== 'object') {
    errors.push({ field: 'calculations', msg: 'Calculation results snapshot is required.' });
  } else {
    const requiredNumericFields = [
      'area',
      'dhanam',
      'runam',
      'vaaram',
      'tithi',
      'nakshatram',
      'yoni',
      'amsam',
      'aaya',
    ];
    for (const key of requiredNumericFields) {
      if (typeof calculations[key] !== 'number' || !Number.isFinite(calculations[key])) {
        errors.push({ field: `calculations.${key}`, msg: `calculations.${key} must be a valid number.` });
      }
    }
    const ageVal = calculations.age;
    const validAge =
      (typeof ageVal === 'number' && Number.isFinite(ageVal)) ||
      (typeof ageVal === 'string' && ageVal.trim().length > 0 && !Number.isNaN(Number(ageVal)));
    if (!validAge) {
      errors.push({ field: 'calculations.age', msg: 'calculations.age must be a valid number or numeric string.' });
    }
  }

  if (!Array.isArray(details) || details.length === 0) {
    errors.push({ field: 'details', msg: 'Calculation details array is required.' });
  }

  if (typeof nakshatra_name !== 'string' || nakshatra_name.trim().length === 0) {
    errors.push({ field: 'nakshatra_name', msg: 'nakshatra_name is required.' });
  }

  if (errors.length > 0) {
    return res.status(422).json({
      detail: errors.map((e) => e.msg).join(' '),
      errors,
    });
  }

  req.validatedReport = {
    reportName,
    inputs: {
      length: inputs.length,
      breadth: inputs.breadth,
      height: inputs.height,
      nakshatra: inputs.nakshatra,
    },
    calculations: {
      area: calculations.area,
      dhanam: calculations.dhanam,
      runam: calculations.runam,
      vaaram: calculations.vaaram,
      tithi: calculations.tithi,
      nakshatram: calculations.nakshatram,
      yoni: calculations.yoni,
      amsam: calculations.amsam,
      aaya: calculations.aaya,
      age: calculations.age,
    },
    details,
    nakshatra_name: nakshatra_name.trim(),
    vaaram_note: typeof snapshot.vaaram_note === 'string' ? snapshot.vaaram_note : '',
    tarabalam: snapshot.tarabalam ?? null,
    recommendations: Array.isArray(snapshot.recommendations) ? snapshot.recommendations : [],
  };

  return next();
}

export function validateRenameReport(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(422).json({ detail: 'Request body must be a JSON object.' });
  }

  const errors = [];
  const reportName = validateReportNameValue(body.reportName, errors);

  if (errors.length > 0) {
    return res.status(422).json({
      detail: errors.map((e) => e.msg).join(' '),
      errors,
    });
  }

  req.validatedRename = { reportName };
  return next();
}
