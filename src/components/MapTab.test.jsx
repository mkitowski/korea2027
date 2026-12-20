import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_DATA } from '../api/sheets';
import MapTab from './MapTab';

function MapTabHarness({ onCreate = vi.fn(async () => true), onDelete = vi.fn() }) {
  const [items, setItems] = useState(INITIAL_DATA.Locations);

  const create = async (item) => {
    const saved = await onCreate(item);
    if (saved) setItems((current) => [...current, item]);
    return saved;
  };

  const remove = (id) => {
    onDelete(id);
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return <MapTab items={items} onCreate={create} onDelete={remove} />;
}

describe('MapTab', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default places, embedded map preview, and Naver/Kakao links', () => {
    render(<MapTabHarness />);

    expect(screen.getByTitle(/Mapa: Lotnisko Incheon/i)).toBeInTheDocument();
    expect(screen.getAllByText('Naver Map').length).toBeGreaterThan(0);
    expect(screen.getAllByText('KakaoMap').length).toBeGreaterThan(0);
    expect(screen.getByRole('combobox', { name: 'Zapisana lokalizacja' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moja lokalizacja' })).toBeInTheDocument();
    expect(screen.queryByText(/Pobierz swoją pozycję GPS/)).not.toBeInTheDocument();
  });

  it('selects a saved location from the mobile dropdown', async () => {
    const user = userEvent.setup();
    render(<MapTabHarness />);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Zapisana lokalizacja' }),
      'm5'
    );

    expect(screen.getByTitle('Mapa: Dworzec Seul (AREX / KTX)')).toBeInTheDocument();
  });

  it('adds a new hotel pin and deletes it', async () => {
    const user = userEvent.setup();
    render(<MapTabHarness />);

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

    render(<MapTabHarness />);

    await user.click(screen.getByRole('button', { name: 'Moja lokalizacja' }));

    expect(screen.getByTitle('Mapa: Moja lokalizacja')).toBeInTheDocument();
    expect(screen.getByText('0 m')).toBeInTheDocument();
  });

  it('migrates previously saved custom locations to the sheet-backed data', async () => {
    const onCreate = vi.fn(async () => true);
    const legacyLocation = {
      id: 'legacy-custom',
      name: 'Kawiarnia',
      ko: '',
      category: 'Jedzenie',
      lat: 37.5,
      lng: 126.9,
      note: '',
    };
    localStorage.setItem('korea_map_places_v1', JSON.stringify([...INITIAL_DATA.Locations, legacyLocation]));

    render(<MapTabHarness onCreate={onCreate} />);

    await screen.findAllByText('Kawiarnia');
    expect(onCreate).toHaveBeenCalledWith(legacyLocation);
    expect(localStorage.getItem('korea_map_places_v1')).toBeNull();
  });
});
