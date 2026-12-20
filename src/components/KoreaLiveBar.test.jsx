import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import KoreaLiveBar from './KoreaLiveBar';

describe('KoreaLiveBar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders KST clock and fetched weather for Seoul and Jeju', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => [
        { current: { temperature_2m: -2.4, weather_code: 0, wind_speed_10m: 11.2 } },
        { current: { temperature_2m: 6.7, weather_code: 61, wind_speed_10m: 24.4 } },
      ],
    });

    render(<KoreaLiveBar />);

    expect(screen.getByText(/Czas w Korei/i)).toBeInTheDocument();
    expect(screen.getByText(/Czas w Gdańsku/i)).toBeInTheDocument();
    expect(screen.getByText('Seul')).toBeInTheDocument();
    expect(screen.getByText('Jeju')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('-2°C').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('Bezchmurnie')).toBeInTheDocument();
    expect(screen.getByText('11 km/h')).toBeInTheDocument();

    expect(screen.getAllByText('7°C').length).toBeGreaterThan(0);
    expect(screen.getByText('Deszcz')).toBeInTheDocument();
    expect(screen.getByText('24 km/h')).toBeInTheDocument();
  });

  it('renders fallback message when weather fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network error'));

    render(<KoreaLiveBar />);

    await waitFor(() => {
      expect(screen.getAllByText('Brak danych')).toHaveLength(2);
    });
  });
});
