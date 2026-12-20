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
        { current: { temperature_2m: 3.2, weather_code: 2, wind_speed_10m: 15.6 } },
      ],
    });

    render(<KoreaLiveBar />);

    expect(screen.getByText(/Czas w Korei/i)).toBeInTheDocument();
    expect(screen.getByText(/Czas w Polsce/i)).toBeInTheDocument();
    expect(screen.getByText(/🇰🇷 Czas w Korei/)).toBeInTheDocument();
    expect(screen.getAllByText('🇰🇷 Korea')).toHaveLength(1);
    expect(screen.getAllByText('🇵🇱 Polska')).toHaveLength(1);
    expect(screen.getAllByText('Seul').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Jeju').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Gdańsk').length).toBeGreaterThan(0);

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
      expect(screen.getAllByText('Brak danych')).toHaveLength(3);
    });
  });
});
