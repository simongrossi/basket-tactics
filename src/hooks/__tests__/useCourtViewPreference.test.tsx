// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useCourtViewPreference } from '../useCourtViewPreference';

const KEY = 'bt:courtView:v1';
beforeEach(() => window.localStorage.clear());
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('useCourtViewPreference', () => {
  it('démarre en vue classique', () => {
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('classic');
  });

  it('retient le choix', () => {
    const first = renderHook(() => useCourtViewPreference());
    act(() => first.result.current[1]('tilted'));
    expect(window.localStorage.getItem(KEY)).toBe('tilted');
    first.unmount();
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('tilted');
  });

  it('ignore une valeur illisible', () => {
    window.localStorage.setItem(KEY, '{oups');
    expect(renderHook(() => useCourtViewPreference()).result.current[0]).toBe('classic');
  });

  it('fonctionne sans stockage', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('bloqué'); });
    const { result } = renderHook(() => useCourtViewPreference());
    act(() => result.current[1]('tilted'));
    expect(result.current[0]).toBe('tilted');
  });
});
