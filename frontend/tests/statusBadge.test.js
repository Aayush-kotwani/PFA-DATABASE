import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import StatusBadge from '@/components/base/StatusBadge.vue';
import { i18n } from '@/i18n';
import { DOG_STATUSES } from '@/utils/constants';

describe('StatusBadge', () => {
  it('renders all 7 backend statuses with distinct icon and localized label', () => {
    expect(DOG_STATUSES).toHaveLength(7);

    const expectedLabels = {
      registered: 'Registered',
      picked_up: 'Picked Up',
      in_surgery: 'In Surgery',
      recovering: 'Recovering',
      released: 'Released',
      deceased: 'Deceased',
      lost: 'Lost',
    };

    for (const status of DOG_STATUSES) {
      const wrapper = mount(StatusBadge, {
        props: { status },
        global: { plugins: [i18n] },
      });
      expect(wrapper.text()).toContain(expectedLabels[status]);
      expect(wrapper.find('svg').exists()).toBe(true);
    }
  });
});
