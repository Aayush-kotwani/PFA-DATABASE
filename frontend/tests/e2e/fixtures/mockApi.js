const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

export const TINY_PNG_BUFFER = Buffer.from(TINY_PNG_BASE64, 'base64');

const BASE_AREA = {
  id: 1,
  name: 'Zone Alpha',
  short_code: 'ZAL',
  color_hex: '#0D9488',
  color_name: 'Deep Teal',
  ward_no: 'W1',
  is_active: true,
  last_dog_number: 11,
};

/**
 * Install deterministic OpenAPI-aligned API mocks on a Playwright Page.
 * @param {import('@playwright/test').Page} page
 * @param {{ initialRole?: 'admin' | 'volunteer' }} [options]
 */
export async function installApiMocks(page, { initialRole = 'volunteer' } = {}) {
  let activeRole = initialRole;

  const state = {
    areas: [{ ...BASE_AREA }],
    dogs: [
      {
        id: 11,
        dog_code: 'ZAL-011',
        dog_name: 'Sheru',
        area_id: 1,
        area: { id: 1, name: 'Zone Alpha', short_code: 'ZAL', color_hex: '#0D9488', ward_no: 'W1' },
        status: 'recovering',
        sex: 'female',
        age_group: 'adult',
        landmark: 'Near Clock Tower',
        capture_address: 'Market Road',
        guardian_name: 'Kiran',
        guardian_phone: '+91-99000-11111',
        primary_photo_url: null,
        created_at: '2026-12-01T10:00:00Z',
      },
    ],
    casesByDog: {
      11: [
        {
          id: 101,
          dog_id: 11,
          pickup_date: '2026-11-20',
          surgery_date: '2026-11-21',
          drop_date: null,
          procedure: 'Ovariohysterectomy',
          surgeon_name: 'Dr. Rao',
          surgery_outcome: 'success',
          case_issue: 'Routine sterilization',
          post_op_notes: 'Stable',
        },
      ],
    },
    due: {
      as_of: '2026-12-05',
      days: 30,
      overdue: [
        {
          id: 201,
          dog_id: 11,
          dog_code: 'ZAL-011',
          area_name: 'Zone Alpha',
          area_color_hex: '#0D9488',
          vaccine_name: 'Anti-Rabies',
          date_given: '2025-11-30',
          next_due_date: '2026-11-30',
          days_until_due: -5,
          given_by: 'Dr. Rao',
        },
      ],
      upcoming: [],
    },
    users: [
      { id: 1, name: 'Clinic Lead', email: 'admin@example.org', role: 'admin', is_active: true },
      { id: 2, name: 'Field Staff', email: 'vol@example.org', role: 'volunteer', is_active: true },
    ],
    auditLogs: [
      {
        id: 1,
        action: 'create',
        table_name: 'dogs',
        record_id: 11,
        user_id: 2,
        user_name: 'Field Staff',
        created_at: '2026-12-01T10:00:00Z',
        changes: { dog_code: 'ZAL-011' },
      },
    ],
  };

  function serializeDog(dog) {
    if (activeRole === 'admin') return dog;
    const safeDog = { ...dog };
    delete safeDog.guardian_phone;
    return safeDog;
  }

  function currentUser() {
    return activeRole === 'admin'
      ? { id: 1, name: 'Clinic Lead', email: 'admin@example.org', role: 'admin', is_active: true }
      : { id: 2, name: 'Field Staff', email: 'vol@example.org', role: 'volunteer', is_active: true };
  }

  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    const method = req.method();

    const json = (status, body) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });

    if (path === '/api/auth/login' && method === 'POST') {
      const payload = req.postDataJSON() || {};
      if (payload.password === 'wrong-pass') {
        return json(401, {
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
      }
      if (String(payload.email || '').includes('admin')) {
        activeRole = 'admin';
      } else if (String(payload.email || '').includes('vol')) {
        activeRole = 'volunteer';
      }
      return json(200, {
        access_token: `mock-jwt-${activeRole}`,
        user: currentUser(),
      });
    }

    if (path === '/api/auth/me' && method === 'GET') {
      return json(200, currentUser());
    }

    if (path === '/api/dashboard/stats' && method === 'GET') {
      return json(200, {
        total_dogs: state.dogs.length,
        by_status: { recovering: 1 },
        by_area: [{ area_id: 1, area_name: 'Zone Alpha', color_hex: '#0D9488', count: state.dogs.length }],
        sterilized_this_month: 2,
        sterilized_last_month: 1,
        monthly_sterilizations: [{ month: '2026-12', label: 'Dec', count: 2 }],
        recovery_attention: [],
        vaccinations_due: { overdue: state.due.overdue.length, upcoming_30_days: state.due.upcoming.length },
      });
    }

    if (path === '/api/areas' && method === 'GET') {
      return json(200, { items: state.areas, page: 1, per_page: 100, total: state.areas.length });
    }

    if (path === '/api/dogs' && method === 'GET') {
      return json(200, {
        items: state.dogs.map(serializeDog),
        page: 1,
        per_page: 20,
        total: state.dogs.length,
      });
    }

    if (path === '/api/dogs' && method === 'POST') {
      const body = req.postDataJSON() || {};
      const nextId = state.dogs.length + 12;
      const newDog = {
        id: nextId,
        dog_code: `ZAL-0${nextId}`,
        dog_name: body.dog_name || null,
        area_id: Number(body.area_id || 1),
        area: { id: 1, name: 'Zone Alpha', short_code: 'ZAL', color_hex: '#0D9488', ward_no: 'W1' },
        status: body.status || 'registered',
        sex: body.sex || 'unknown',
        age_group: body.age_group || null,
        landmark: body.landmark || '',
        capture_address: body.capture_address || null,
        guardian_name: body.guardian_name || null,
        guardian_phone: body.guardian_phone || null,
        primary_photo_url: null,
        created_at: new Date().toISOString(),
      };
      state.dogs.unshift(newDog);
      state.casesByDog[nextId] = [];
      return json(201, serializeDog(newDog));
    }

    const dogMatch = path.match(/^\/api\/dogs\/(\d+)$/);
    if (dogMatch && method === 'GET') {
      const id = Number(dogMatch[1]);
      const found = state.dogs.find((d) => d.id === id);
      if (!found) return json(404, { error: { code: 'NOT_FOUND', message: 'Dog not found' } });
      return json(200, serializeDog(found));
    }

    const photosMatch = path.match(/^\/api\/dogs\/(\d+)\/photos$/);
    if (photosMatch && method === 'GET') {
      return json(200, { items: [], total: 0 });
    }
    if (photosMatch && method === 'POST') {
      return json(201, { id: 501, dog_id: Number(photosMatch[1]), is_primary: true, photo_url: '' });
    }

    const casesMatch = path.match(/^\/api\/dogs\/(\d+)\/cases$/);
    if (casesMatch && method === 'GET') {
      const id = Number(casesMatch[1]);
      const items = state.casesByDog[id] || [];
      return json(200, { items, page: 1, per_page: 50, total: items.length });
    }
    if (casesMatch && method === 'POST') {
      const id = Number(casesMatch[1]);
      const body = req.postDataJSON() || {};
      const created = {
        id: Date.now(),
        dog_id: id,
        pickup_date: body.pickup_date || '2026-12-10',
        surgery_date: body.surgery_date || '2026-12-10',
        drop_date: body.drop_date || null,
        procedure: body.procedure || 'Spay / Neuter',
        surgeon_name: body.surgeon_name || 'Dr. Mehta',
        surgery_outcome: body.surgery_outcome || 'success',
        case_issue: body.case_issue || null,
        post_op_notes: body.post_op_notes || null,
      };
      state.casesByDog[id] = [created, ...(state.casesByDog[id] || [])];
      return json(201, created);
    }

    const vaxMatch = path.match(/^\/api\/dogs\/(\d+)\/vaccinations$/);
    if (vaxMatch && method === 'GET') {
      return json(200, { items: [], page: 1, per_page: 50, total: 0 });
    }
    if (vaxMatch && method === 'POST') {
      const id = Number(vaxMatch[1]);
      const body = req.postDataJSON() || {};
      state.due.overdue = state.due.overdue.filter((row) => row.dog_id !== id);
      return json(201, {
        id: Date.now(),
        dog_id: id,
        vaccine_name: body.vaccine_name || 'Anti-Rabies',
        date_given: body.date_given || '2026-12-11',
        next_due_date: body.next_due_date || '2027-12-11',
        given_by: body.given_by || null,
      });
    }

    if (path === '/api/vaccinations/due' && method === 'GET') {
      return json(200, state.due);
    }

    if (path === '/api/users' && method === 'GET') {
      if (activeRole !== 'admin') {
        return json(403, { error: { code: 'FORBIDDEN', message: 'Admin required' } });
      }
      return json(200, { items: state.users, page: 1, per_page: 20, total: state.users.length });
    }

    if (path === '/api/audit-logs' && method === 'GET') {
      if (activeRole !== 'admin') {
        return json(403, { error: { code: 'FORBIDDEN', message: 'Admin required' } });
      }
      return json(200, { items: state.auditLogs, page: 1, per_page: 20, total: state.auditLogs.length });
    }

    return json(200, { items: [], total: 0 });
  });

  return {
    setRole(nextRole) {
      activeRole = nextRole;
    },
  };
}

/**
 * Seed localStorage session on the app origin without addInitScript overrides.
 * @param {import('@playwright/test').Page} page
 * @param {'admin' | 'volunteer'} role
 */
export async function seedAuthSession(page, role = 'volunteer') {
  const user =
    role === 'admin'
      ? { id: 1, name: 'Clinic Lead', email: 'admin@example.org', role: 'admin', is_active: true }
      : { id: 2, name: 'Field Staff', email: 'vol@example.org', role: 'volunteer', is_active: true };
  if (page.url() === 'about:blank') {
    await page.goto('/login');
  }
  await page.evaluate(
    ({ token, userObj }) => {
      localStorage.setItem('pfa_access_token', token);
      localStorage.setItem('pfa_user', JSON.stringify(userObj));
    },
    { token: `mock-jwt-${role}`, userObj: user }
  );
}
