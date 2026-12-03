import { z } from 'zod';
import {
  DOG_AGE_GROUPS,
  DOG_BODY_CONDITIONS,
  DOG_SEXES,
  DOG_STATUSES,
} from '@/utils/constants';

const optionalTrimmedString = (maxLen) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return null;
      const trimmed = String(val).trim();
      return trimmed === '' ? null : trimmed;
    },
    maxLen ? z.string().max(maxLen).nullable() : z.string().nullable(),
  );

const optionalNumberInRange = (min, max) =>
  z.preprocess((val) => {
    if (val === undefined || val === null || val === '') return null;
    const num = Number(val);
    return Number.isNaN(num) ? val : num;
  }, z.number().min(min).max(max).nullable());

const optionalEnum = (values) =>
  z.preprocess(
    (val) => (val === '' || val === undefined ? null : val),
    z.enum(values).nullable(),
  );

export const step2Schema = z.object({
  area_id: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number({ required_error: 'Area is required' }).int().positive('Area is required'),
  ),
  latitude: optionalNumberInRange(-90, 90),
  longitude: optionalNumberInRange(-180, 180),
  capture_address: optionalTrimmedString(null),
  landmark: optionalTrimmedString(200),
});

export const step3Schema = z.object({
  sex: z.enum(DOG_SEXES).default('unknown'),
  approx_age: optionalTrimmedString(30),
  age_group: optionalEnum(DOG_AGE_GROUPS),
  coat_description: optionalTrimmedString(200),
  weight_kg: optionalNumberInRange(0, 150),
  body_condition: optionalEnum(DOG_BODY_CONDITIONS),
  is_pregnant: z.boolean().nullable().optional(),
  temperament: optionalTrimmedString(null),
  ear_notch_done: z.boolean().default(false),
  status: z.enum(DOG_STATUSES).default('registered'),
});

export const step4Schema = z.object({
  guardian_name: optionalTrimmedString(100),
  guardian_phone: optionalTrimmedString(20),
});

export const step5Schema = z.object({
  medical_conditions: optionalTrimmedString(null),
  medical_history: optionalTrimmedString(null),
});

export const dogCreateSchema = step2Schema
  .merge(step3Schema)
  .merge(step4Schema)
  .merge(step5Schema);

/**
 * Validate a single wizard step (2..5). Step 1 (photo) is optional.
 * @param {number} step
 * @param {Record<string, unknown>} values
 * @returns {{ success: boolean, errors: Record<string, string>, data?: Record<string, unknown> }}
 */
export function validateDogStep(step, values) {
  const schemaMap = {
    2: step2Schema,
    3: step3Schema,
    4: step4Schema,
    5: dogCreateSchema,
  };
  const schema = schemaMap[step];
  if (!schema) return { success: true, errors: {}, data: values };

  const parsed = schema.safeParse(values);
  if (parsed.success) {
    return { success: true, errors: {}, data: parsed.data };
  }

  const errors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] || 'form');
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return { success: false, errors };
}

/**
 * Build clean DogCreateInSchema payload from validated form data.
 * @param {Record<string, unknown>} parsed
 * @returns {Record<string, unknown>}
 */
export function buildDogPayload(parsed) {
  return {
    ...parsed,
    is_pregnant: parsed.sex === 'female' ? Boolean(parsed.is_pregnant) : null,
  };
}
