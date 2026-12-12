import { z } from 'zod';

export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

/**
 * Zod schema mirroring backend/app/schemas/area.py
 * (AreaCreateInSchema & AreaUpdateInSchema).
 */
export const areaSchema = z.object({
  name: z.string().trim().min(1, 'Area name is required').max(120, 'Max 120 characters'),
  short_code: z.string().trim().min(1, 'Short code is required').max(10, 'Max 10 characters'),
  ward_no: z.string().trim().min(1, 'Ward number is required').max(20, 'Max 20 characters'),
  color_name: z.string().trim().min(1, 'Colour name is required').max(30, 'Max 30 characters'),
  color_hex: z
    .string()
    .trim()
    .regex(HEX_COLOR_REGEX, 'Colour hex must be in format #RRGGBB'),
  landmark: z.string().trim().max(200, 'Max 200 characters').optional().or(z.literal('')),
  animal_lover_name: z
    .string()
    .trim()
    .max(100, 'Max 100 characters')
    .refine((v) => !v || !/\d/.test(v), 'Name cannot contain numbers')
    .optional()
    .or(z.literal('')),
  animal_lover_phone: z.string().trim().max(20, 'Max 20 characters').optional().or(z.literal('')),
  is_active: z.boolean().optional(),
});

/**
 * Validate area form data and normalize optional blank strings to null.
 * @param {object} input
 * @returns {{ valid: boolean, data: object|null, errors: Record<string, string> }}
 */
export function validateAreaForm(input) {
  const parsed = areaSchema.safeParse(input);
  if (!parsed.success) {
    const errors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!errors[key]) errors[key] = issue.message;
    }
    return { valid: false, data: null, errors };
  }

  const d = parsed.data;
  return {
    valid: true,
    data: {
      name: d.name,
      short_code: d.short_code.toUpperCase(),
      ward_no: d.ward_no,
      color_name: d.color_name,
      color_hex: d.color_hex.toUpperCase(),
      landmark: d.landmark ? d.landmark : null,
      animal_lover_name: d.animal_lover_name ? d.animal_lover_name : null,
      animal_lover_phone: d.animal_lover_phone ? d.animal_lover_phone : null,
      ...(typeof d.is_active === 'boolean' ? { is_active: d.is_active } : {}),
    },
    errors: {},
  };
}
