import { z } from 'zod';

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

export const vaccinationSchema = z
  .object({
    vaccine_name: z.string().trim().min(1, 'Vaccine name is required').max(100),
    date_given: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date given is required'),
    next_due_date: optionalDate,
    batch_no: optionalTrimmed(50),
    given_by: optionalTrimmed(100),
    case_id: z.preprocess((val) => {
      if (val === undefined || val === null || val === '') return null;
      const n = Number(val);
      return Number.isNaN(n) ? val : n;
    }, z.number().int().positive().nullable()),
    notes: optionalTrimmed(null),
  })
  .superRefine((data, ctx) => {
    if (data.next_due_date && data.next_due_date < data.date_given) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['next_due_date'],
        message: 'Next due date cannot be before date given',
      });
    }
  });

/**
 * Validate vaccination form values against vaccinationSchema.
 * @param {Record<string, unknown>} values
 */
export function validateVaccinationForm(values) {
  const parsed = vaccinationSchema.safeParse(values);
  if (parsed.success) return { success: true, errors: {}, data: parsed.data };
  const errors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return { success: false, errors };
}
