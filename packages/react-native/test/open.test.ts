import { describe, expect, it } from 'vitest';
import { openEimzo } from '../src/open.ts';

const linking = (installed: boolean) => {
  const opened: string[] = [];
  return {
    opened,
    canOpenURL: async () => installed,
    openURL: async (url: string) => opened.push(url),
  };
};

describe('openEimzo', () => {
  it('opens the deeplink when the app is installed', async () => {
    const l = linking(true);
    expect(await openEimzo('eimzo://sign?qc=abc', l, 'android')).toBe(true);
    expect(l.opened).toEqual(['eimzo://sign?qc=abc']);
  });

  it('sends users to the right store when it is missing', async () => {
    const android = linking(false);
    expect(await openEimzo('eimzo://sign?qc=abc', android, 'android')).toBe(false);
    expect(android.opened[0]).toContain('play.google.com/store/apps/details?id=uz.yt.idcard.eimzo');
    const ios = linking(false);
    await openEimzo('eimzo://sign?qc=abc', ios, 'ios');
    expect(ios.opened[0]).toBe('https://apps.apple.com/app/id1563416406');
  });
});
