import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import * as sheets from './api/sheets';

vi.mock('./components/KoreaLiveBar', () => ({
  default: ({ mode }) => mode === 'desktop' ? null : <div data-testid="korea-live-bar">KoreaLiveBar</div>,
}));

vi.mock('./api/sheets', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    isRemoteEnabled: vi.fn(() => false),
    fetchAll: vi.fn(async () => structuredClone(actual.INITIAL_DATA)),
    mutateSheet: vi.fn(async (_sheet, _action, payload) => ({ ok: true, ...payload })),
  };
});

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders header, trip banner, live bar, and switches tabs', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Korea 2027' })).toBeInTheDocument();
    expect(screen.queryByText('Tryb lokalny')).not.toBeInTheDocument();
    expect(screen.getByText('Kitek 2026')).toBeInTheDocument();
    expect(screen.getByTestId('korea-live-bar')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Plan wyprawy · Seul \(solo\)/i)).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: /Lista rzeczy/i })[0]);
    expect(screen.getByText('Postęp pakowania')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Jet lag \+8h/i })[0]);
    expect(screen.getByText(/Adaptacja do jet lagu \(\+8h w lutym\)/i)).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Timeline/i })[0]);
    await user.click(screen.getByRole('button', { name: 'Dodaj zadanie' }));
    expect(screen.getByPlaceholderText('Zadanie przed wyjazdem...')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Budżet/i })[0]);
    expect(screen.getByText('Suma planowana')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Kalkulator/i })[0]);
    expect(screen.getByText('Kalkulator KRW ↔ PLN')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Mapa/i })[0]);
    expect(screen.getByRole('combobox', { name: 'Zapisana lokalizacja' })).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /Info Korea/i })[0]);
    expect(screen.getByText(/Rozmówki offline/i)).toBeInTheDocument();
  });

  it('shows error banner when fetchAll fails and allows reload', async () => {
    const user = userEvent.setup();
    vi.mocked(sheets.fetchAll)
      .mockRejectedValueOnce(new Error('Timeout'))
      .mockResolvedValueOnce(sheets.INITIAL_DATA);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Błąd pobierania danych (Timeout).')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Odśwież/i }));

    await waitFor(() => {
      expect(screen.queryByText('Błąd pobierania danych (Timeout).')).not.toBeInTheDocument();
    });
    expect(sheets.fetchAll).toHaveBeenCalledTimes(2);
  });

  it('creates an item in Packing tab and persists via mutateSheet', async () => {
    const user = userEvent.setup();

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Plan wyprawy · Seul \(solo\)/i)).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: /Lista rzeczy/i })[0]);
    await user.click(screen.getByRole('button', { name: 'Dodaj rzecz' }));
    await user.type(screen.getByPlaceholderText('Dodaj rzecz do spakowania...'), 'Okulary');
    await user.click(screen.getByRole('button', { name: /Dodaj/i }));

    expect(screen.getByText('Okulary')).toBeInTheDocument();
    expect(sheets.mutateSheet).toHaveBeenCalledWith(
      'Packing',
      'create',
      expect.objectContaining({
        item: expect.objectContaining({ name: 'Okulary' }),
      })
    );
  });

  it('creates a map location in the Locations sheet', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: /Mapa/i })[0]);
    await user.type(screen.getByPlaceholderText('Nazwa hotelu lub miejsca...'), 'Hotel testowy');
    await user.type(screen.getByPlaceholderText('Lat (np. 37.56)'), '37.5');
    await user.type(screen.getByPlaceholderText('Lng (np. 126.97)'), '126.9');
    await user.click(screen.getByRole('button', { name: 'Dodaj punkt' }));

    expect(sheets.mutateSheet).toHaveBeenCalledWith(
      'Locations',
      'create',
      expect.objectContaining({
        item: expect.objectContaining({ name: 'Hotel testowy', lat: 37.5, lng: 126.9 }),
      })
    );
  });

  it('shows save error and reloads data when a mutation fails', async () => {
    const user = userEvent.setup();
    vi.mocked(sheets.mutateSheet)
      .mockRejectedValueOnce(new Error('Brak połączenia'))
      .mockResolvedValueOnce({ ok: true });
    vi.mocked(sheets.fetchAll).mockResolvedValueOnce(sheets.INITIAL_DATA);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Plan wyprawy · Seul \(solo\)/i)).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: /Lista rzeczy/i })[0]);
    await user.click(screen.getByRole('button', { name: 'Dodaj rzecz' }));
    await user.type(screen.getByPlaceholderText('Dodaj rzecz do spakowania...'), 'Plecak');
    await user.click(screen.getByRole('button', { name: /Dodaj/i }));

    await waitFor(() => {
      expect(screen.getByText('Błąd zapisu (Brak połączenia)')).toBeInTheDocument();
    });
  });

  it('hides Packing and Timeline tabs when all their items are completed', async () => {
    const completedData = {
      ...structuredClone(sheets.INITIAL_DATA),
      Packing: sheets.INITIAL_DATA.Packing.map((item) => ({ ...item, packed: true })),
      Timeline: sheets.INITIAL_DATA.Timeline.map((item) => ({ ...item, status: 'Gotowe' })),
    };
    vi.mocked(sheets.fetchAll).mockResolvedValueOnce(completedData);

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Plan wyprawy · Seul \(solo\)/i)).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /Lista rzeczy/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Timeline/i })).not.toBeInTheDocument();
  });
});
