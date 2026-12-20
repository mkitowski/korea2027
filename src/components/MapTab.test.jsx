import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MapTab from './MapTab';

describe('MapTab', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default places, embedded map preview, and Naver/Kakao links', () => {
    render(<MapTab />);

    expect(screen.getByTitle(/Mapa: Lotnisko Incheon/i)).toBeInTheDocument();
    expect(screen.getAllByText('Naver Map').length).toBeGreaterThan(0);
    expect(screen.getAllByText('KakaoMap').length).toBeGreaterThan(0);
    expect(screen.getByRole('combobox', { name: 'Zapisana lokalizacja' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moja lokalizacja' })).toBeInTheDocument();
    expect(screen.queryByText(/Pobierz swoją pozycję GPS/)).not.toBeInTheDocument();
  });

  it('selects a saved location from the mobile dropdown', async () => {
    const user = userEvent.setup();
    render(<MapTab />);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Zapisana lokalizacja' }),
      'm5'
    );

    expect(screen.getByTitle('Mapa: Dworzec Seul (AREX / KTX)')).toBeInTheDocument();
  });

  it('adds a new hotel pin and deletes it', async () => {
    const user = userEvent.setup();
    render(<MapTab />);

    await user.type(screen.getByPlaceholderText('Nazwa hotelu lub miejsca...'), 'Hotel Lotte');
    await user.type(screen.getByPlaceholderText('Nazwa po koreańsku (opcjonalnie)'), '롯데호텔');
    await user.type(screen.getByPlaceholderText('Lat (np. 37.56)'), '37.5651');
    await user.type(screen.getByPlaceholderText('Lng (np. 126.97)'), '126.9810');
    await user.click(screen.getByTitle('Dodaj punkt'));

    expect(screen.getByTitle('Mapa: Hotel Lotte')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Usuń Hotel Lotte' }));
    expect(screen.queryByTitle('Mapa: Hotel Lotte')).not.toBeInTheDocument();
  });

  it('requests GPS location and shows user coordinates and distances', async () => {
    const user = userEvent.setup();
    const getCurrentPosition = vi.fn((success) =>
      success({
        coords: {
          latitude: 37.4602,
          longitude: 126.4407,
          accuracy: 12,
        },
      })
    );

    Object.defineProperty(globalThis.navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<MapTab />);

    await user.click(screen.getByRole('button', { name: 'Moja lokalizacja' }));

    expect(screen.getByTitle('Mapa: Moja lokalizacja')).toBeInTheDocument();
    expect(screen.getByText('0 m')).toBeInTheDocument();
  });
});
