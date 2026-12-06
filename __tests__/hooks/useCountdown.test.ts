import {act, renderHook} from '@testing-library/react-native';
import {formatClock, useCountdown} from '../../src/hooks/useCountdown';

describe('useCountdown', () => {
  it('formats mm:ss', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(29)).toBe('00:29');
    expect(formatClock(125)).toBe('02:05');
  });

  it('counts down and stops at zero', async () => {
    const target = Date.now() + 2000;
    const {result} = await renderHook(() => useCountdown(target));
    expect(result.current).toBeGreaterThanOrEqual(1);
    await act(async () => {
      await new Promise(r => setTimeout(r, 2300));
    });
    expect(result.current).toBe(0);
  });

  it('is 0 for a past target', async () => {
    const {result} = await renderHook(() => useCountdown(0));
    expect(result.current).toBe(0);
  });
});
