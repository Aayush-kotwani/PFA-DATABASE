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

/**
 * Strip non-digits (and optional leading 91 country code) and cap at 10 digits.
 * @param {unknown} raw
 * @returns {string}
 */
export function normalizePhone10Digits(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  }
  return digits.slice(0, 10);
}

const optionalNameString = (maxLen) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return null;
      const trimmed = String(val).trim();
      return trimmed === '' ? null : trimmed;
    },
    z
      .string()
      .max(maxLen)
      .refine((v) => !/\d/.test(v), 'Name cannot contain numbers')
      .nullable(),
  );

const optionalPhone10Digits = () =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return null;
      const trimmed = String(val).trim();
      return trimmed === '' ? null : trimmed;
    },
    z
      .string()
      .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits')
      .nullable(),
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
  landmark: z.string().trim().min(1, 'Landmark is required').max(200),
});

export const step3Schema = z.object({
  dog_name: optionalNameString(100),
  sex: z.preprocess(
    (val) => (val === '' || val === null ? undefined : val),
    z.enum(DOG_SEXES, { required_error: 'Sex is required', invalid_type_error: 'Sex is required' }),
  ),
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
  guardian_name: optionalNameString(100),
  guardian_phone: optionalPhone10Digits(),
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

export const dogUpdateSchema = z
  .object({
    latitude: optionalNumberInRange(-90, 90),
    longitude: optionalNumberInRange(-180, 180),
    capture_address: optionalTrimmedString(null),
    landmark: z.string().trim().min(1, 'Landmark is required').max(200),
  })
  .merge(step3Schema)
  .merge(step4Schema)
  .merge(step5Schema);

/**
 * Validate dog update form values against dogUpdateSchema.
 * @param {Record<string, unknown>} values
 */
export function validateDogUpdate(values) {
  const parsed = dogUpdateSchema.safeParse(values);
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
 * Build clean DogUpdateInSchema payload.
 * Never includes area_id, dog_code, or public_token; omits guardian_phone when not allowed.
 * @param {Record<string, unknown>} parsed
 * @param {boolean} includeGuardianPhone
 */
export function buildDogUpdatePayload(parsed, includeGuardianPhone) {
  const payload = {
    ...parsed,
    is_pregnant: parsed.sex === 'female' ? Boolean(parsed.is_pregnant) : null,
  };
  delete payload.area_id;
  delete payload.dog_code;
  delete payload.public_token;
  if (!includeGuardianPhone) {
    delete payload.guardian_phone;
  }
  return payload;
}
