import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import ConfirmDialog from '@/components/base/ConfirmDialog.vue';
import { i18n } from '@/i18n';

describe('ConfirmDialog', () => {
  it('emits cancel when Escape is pressed while open is true', async () => {
    const wrapper = mount(ConfirmDialog, {
      props: {
        open: true,
        title: 'Confirm Action',
        message: 'Proceed with test action?',
      },
      global: {
        plugins: [i18n],
        stubs: { Teleport: true },
      },
    });

    const dialog = wrapper.find('[role="dialog"]');
    expect(dialog.exists()).toBe(true);

    await dialog.trigger('keydown', { key: 'Escape' });
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });
});
