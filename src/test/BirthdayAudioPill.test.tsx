import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BirthdayAudioPill } from '../components/chrome/BirthdayAudioPill';
import {
  isBirthdayAudioMuted,
  setBirthdayAudioMuted,
} from '../services/birthdayAudio';

describe('BirthdayAudioPill & birthdayAudio mute state', () => {
  afterEach(() => {
    cleanup();
    setBirthdayAudioMuted(false);
  });

  it('toggles between Sound On and Muted and syncs birthdayAudio mute state', () => {
    render(<BirthdayAudioPill />);

    const btn = screen.getByRole('button', {
      name: /Mute birthday music and sounds/i,
    });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(btn).toHaveTextContent('Sound On');
    expect(isBirthdayAudioMuted()).toBe(false);

    fireEvent.click(btn);

    expect(isBirthdayAudioMuted()).toBe(true);
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(btn).toHaveTextContent('Muted');
    expect(btn).toHaveAttribute(
      'aria-label',
      'Unmute birthday music and sounds',
    );
  });
});
