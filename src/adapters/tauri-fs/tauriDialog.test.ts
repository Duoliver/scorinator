import { beforeEach, describe, expect, it, vi } from 'vitest';
import { open } from '@tauri-apps/plugin-dialog';
import { tauriDialog } from './tauriDialog';

vi.mock('@tauri-apps/plugin-dialog', () => ({ open: vi.fn(), save: vi.fn() }));

describe('tauriDialog.pickFolderPath (US-13.12, Task 274)', () => {
  beforeEach(() => {
    vi.mocked(open).mockReset();
  });

  it('opens the dialog for one folder, and gives its path', async () => {
    vi.mocked(open).mockResolvedValue('/home/user/rankings');
    await expect(tauriDialog.pickFolderPath()).resolves.toBe('/home/user/rankings');
    expect(open).toHaveBeenCalledWith({ directory: true, multiple: false });
  });

  it('gives null when the user cancels', async () => {
    vi.mocked(open).mockResolvedValue(null);
    await expect(tauriDialog.pickFolderPath()).resolves.toBeNull();
  });
});
