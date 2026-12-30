import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import InfoTab from './InfoTab';

describe('InfoTab', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it('renders offline phrases, places, emergency numbers and practical tips', () => {
    render(<InfoTab />);

    expect(screen.getByText('Podsumowanie wyjazdu (Solo)')).toBeInTheDocument();
    expect(screen.getByText('Koniec lutego 2027')).toBeInTheDocument();
    expect(screen.getByText(/Rozmówki offline/i)).toBeInTheDocument();
    expect(screen.getByText('안녕하세요')).toBeInTheDocument();
    expect(screen.getByText('인천국제공항')).toBeInTheDocument();
    expect(screen.getByText('112')).toBeInTheDocument();
    expect(screen.getByText('119')).toBeInTheDocument();
    expect(screen.getByText('1330')).toBeInTheDocument();
  });

  it('filters phrases by category and opens fullscreen phrase modal', async () => {
    const user = userEvent.setup();
    render(<InfoTab />);

    await user.click(screen.getByRole('button', { name: 'Jedzenie' }));
    expect(screen.getByText('고기 빼주세요')).toBeInTheDocument();
    expect(screen.queryByText('안녕하세요')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Pokaż Poproszę bez mięsa na dużym ekranie/i }));
    expect(screen.getByRole('dialog', { name: 'Poproszę bez mięsa' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Zamknij podgląd' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('plays a local Korean audio file on mobile', async () => {
    const user = userEvent.setup();
    const play = vi.fn(() => Promise.resolve());
    class MockAudio {
      constructor(src) {
        this.src = src;
      }
      pause() {}
    }
    MockAudio.prototype.play = play;
    vi.stubGlobal('Audio', MockAudio);

    render(<InfoTab />);

    await user.click(screen.getByRole('button', { name: /Odsłuchaj Dzień dobry \/ Cześć/i }));

    expect(play).toHaveBeenCalledTimes(1);
  });

  it('falls back to Web Speech API when local audio fails', async () => {
    const user = userEvent.setup();
    const speak = vi.fn();
    const cancel = vi.fn();
    const resume = vi.fn();
    const koreanVoice = { lang: 'ko-KR', name: 'Korean' };
    class MockUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
        this.rate = 1;
      }
    }

    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel,
      resume,
      getVoices: vi.fn(() => [koreanVoice]),
    });
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);
    vi.stubGlobal('Audio', class {
      constructor() {}
      play() {
        return Promise.reject(new Error('Playback blocked'));
      }
      pause() {}
    });

    render(<InfoTab />);

    await user.click(screen.getByRole('button', { name: /Odsłuchaj Dzień dobry \/ Cześć/i }));

    expect(cancel).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalledTimes(2);
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0][0]).toMatchObject({
      text: '안녕하세요',
      lang: 'ko-KR',
      rate: 0.9,
      volume: 1,
      pitch: 1,
      voice: koreanVoice,
    });
  });
});
