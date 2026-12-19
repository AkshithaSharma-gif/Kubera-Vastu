/**
 * Mongoose schema and model for saved Kubera Vastu calculation reports.
 * Stores an immutable, complete snapshot of the calculation at save time.
 */

import mongoose from 'mongoose';

const CalculationItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    formula: { type: String, required: true },
    input_value: { type: mongoose.Schema.Types.Mixed, required: true },
    raw_result: { type: mongoose.Schema.Types.Mixed, required: true },
    final_result: { type: mongoose.Schema.Types.Mixed, required: true },
    extra_info: { type: String, default: null },
  },
  { _id: false }
);

const TarabalamDetailSchema = new mongoose.Schema(
  {
    input_nakshatra: { type: Number, required: true },
    input_nakshatra_name: { type: String, required: true },
    target_nakshatra: { type: Number, required: true },
    target_nakshatra_name: { type: String, required: true },
    tara_count: { type: Number, required: true },
    tara_number: { type: Number, required: true },
    tara_name: { type: String, required: true },
    suitable: { type: Boolean, required: true },
  },
  { _id: false }
);

const DimensionRecommendationSchema = new mongoose.Schema(
  {
    length: { type: Number, required: true },
    breadth: { type: Number, required: true },
    area: { type: Number, required: true },
    nakshatram: { type: Number, required: true },
    nakshatra_name: { type: String, required: true },
    tara_count: { type: Number, required: true },
    tara_number: { type: Number, required: true },
    tara_name: { type: String, required: true },
    suitable: { type: Boolean, required: true },
    aaya: { type: Number, required: true },
    dhanam: { type: Number, required: true },
    runam: { type: Number, required: true },
  },
  { _id: false }
);

const SavedReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    inputs: {
      length: { type: Number, required: true },
      breadth: { type: Number, required: true },
      height: { type: Number, required: true },
      nakshatra: { type: Number, required: true, min: 1, max: 27 },
    },
    calculations: {
      area: { type: Number, required: true },
      dhanam: { type: Number, required: true },
      runam: { type: Number, required: true },
      vaaram: { type: Number, required: true },
      tithi: { type: Number, required: true },
      nakshatram: { type: Number, required: true },
      yoni: { type: Number, required: true },
      amsam: { type: Number, required: true },
      aaya: { type: Number, required: true },
      // Mixed preserves exact Decimal string or integer matching Age output
      age: { type: mongoose.Schema.Types.Mixed, required: true },
    },
    details: {
      type: [CalculationItemSchema],
      required: true,
      default: [],
    },
    nakshatra_name: { type: String, required: true },
    vaaram_note: { type: String, default: '' },
    tarabalam: {
      type: TarabalamDetailSchema,
      default: null,
    },
    recommendations: {
      type: [DimensionRecommendationSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'saved_reports',
  }
);

SavedReportSchema.index({ userId: 1, createdAt: -1 });
SavedReportSchema.index({ userId: 1, reportName: 1 });
SavedReportSchema.index({ createdAt: -1 });

export const SavedReport =
  mongoose.models.SavedReport || mongoose.model('SavedReport', SavedReportSchema);
