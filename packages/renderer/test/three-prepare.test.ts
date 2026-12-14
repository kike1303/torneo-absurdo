import { describe, expect, it, vi } from 'vitest';
import { takeOnce } from '../src/three/load.ts';

// 025: a botarga loaded ahead of its renderer goes to one renderer only; if none takes it, it is
// freed; and its failure reaches the one that takes it, never as an unhandled rejection.
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('takeOnce', () => {
  it('hands the load to one taker only', async () => {
    const dispose = vi.fn();
    const once = takeOnce(Promise.resolve('botarga'), dispose);
    const first = once.take();
    expect(once.take()).toBeNull();
    await expect(first).resolves.toBe('botarga');
    once.discard();
    await settle();
    expect(dispose).not.toHaveBeenCalled();
  });

  it('frees it once when no renderer takes it', async () => {
    const dispose = vi.fn();
    const once = takeOnce(Promise.resolve('botarga'), dispose);
    once.discard();
    once.discard();
    expect(once.take()).toBeNull();
    await settle();
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(dispose).toHaveBeenCalledWith('botarga');
  });

  it('a failure reaches the taker, and a discarded failure is silent', async () => {
    const failure = new Error('asset_load_failed');
    const taken = takeOnce(Promise.reject(failure), vi.fn());
    await expect(taken.take()).rejects.toBe(failure);
    const dropped = takeOnce(Promise.reject(failure), vi.fn());
    dropped.discard();
    await settle();
  });
});
