import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SosSimulator } from '../components/sections/SosSimulator';
import { DURATION_MS, RANKED_VOLUNTEERS, frameAt } from '../services/sosSimulation';

describe('sosSimulation', () => {
  it('ranks volunteers by distance and walks through the statuses', () => {
    const km = RANKED_VOLUNTEERS.map((v) => v.distanceKm);
    expect(km).toEqual([...km].sort((a, b) => a - b));
    expect(frameAt(0).status).toBe('active');
    expect(frameAt(DURATION_MS)).toMatchObject({ status: 'resolved', etaMinutes: 0 });
  });
});

describe('SosSimulator', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('sends only after a full hold, and can be cancelled', () => {
    vi.useFakeTimers();
    render(<SosSimulator />);
    const button = screen.getByRole('button', { name: 'Hold to send SOS' });

    fireEvent.pointerDown(button);
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.pointerUp(button);
    act(() => void vi.advanceTimersByTime(2000));
    expect(screen.getByText('No alert yet.')).toBeTruthy();

    fireEvent.pointerDown(button);
    act(() => void vi.advanceTimersByTime(1200));
    expect(screen.getByText('SOS alert created.')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel alert' }));
    expect(screen.getByText('Alert cancelled.')).toBeTruthy();
  });
});
