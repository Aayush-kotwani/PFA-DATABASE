import { z } from 'zod';
import { SURGERY_OUTCOMES } from '@/utils/constants';

const optionalTrimmed = (maxLen) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return null;
      const s = String(val).trim();
      return s === '' ? null : s;
    },
    maxLen ? z.string().max(maxLen).nullable() : z.string().nullable(),
  );

const optionalDate = z.preprocess((val) => {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  return s === '' ? null : s;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format').nullable());

const optionalIntRange = (min, max) =>
  z.preprocess((val) => {
    if (val === undefined || val === null || val === '') return null;
    const n = Number(val);
    return Number.isNaN(n) ? val : n;
  }, z.number().int().min(min).max(max).nullable());

export const caseSchema = z
  .object({
    pickup_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pickup date is required'),
    pickup_location: optionalTrimmed(200),
    picked_by: optionalTrimmed(100),
    case_issue: optionalTrimmed(null),
    surgery_date: optionalDate,
    procedure: optionalTrimmed(100),
    surgeon_name: optionalTrimmed(100),
    pre_op_notes: optionalTrimmed(null),
    post_op_notes: optionalTrimmed(null),
    prescription_details: optionalTrimmed(null),
    complications: optionalTrimmed(null),
    drop_date: optionalDate,
    drop_location: optionalTrimmed(200),
    released_same_spot: z.boolean().nullable().optional(),
    surgery_outcome: z.preprocess(
      (val) => (val === '' || val === undefined ? null : val),
      z.enum(SURGERY_OUTCOMES).nullable(),
    ),
    complication_type: optionalTrimmed(100),
    recovery_days: optionalIntRange(0, 365),
  })
  .superRefine((data, ctx) => {
    if (data.surgery_date && data.surgery_date < data.pickup_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['surgery_date'],
        message: 'Surgery date cannot be before pickup date',
      });
    }
    if (data.drop_date && data.drop_date < data.pickup_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['drop_date'],
        message: 'Drop date cannot be before pickup date',
      });
    }
    if (data.surgery_date && data.drop_date && data.drop_date < data.surgery_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['drop_date'],
        message: 'Drop date cannot be before surgery date',
      });
    }
  });

/**
 * Validate case form values against caseSchema.
 * @param {Record<string, unknown>} values
 */
export function validateCaseForm(values) {
  const parsed = caseSchema.safeParse(values);
  if (parsed.success) return { success: true, errors: {}, data: parsed.data };
  const errors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return { success: false, errors };
}
