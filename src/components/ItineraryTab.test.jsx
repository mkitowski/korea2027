import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ItineraryTab from './ItineraryTab';

const SAMPLE_ITEMS = [
  {
    id: 'it1',
    day: 1,
    date: '2027-02-20',
    time: '19:00',
    title: 'Kolacja Kimbap',
    district: 'Euljiro',
    category: 'Jedzenie',
    notes: 'Honbap, bez ryb i alkoholu',
    done: false,
  },
  {
    id: 'it2',
    day: 2,
    date: '2027-02-21',
    time: '07:30',
    title: 'Bukchon Hanok Village',
    district: 'Jongno-gu',
    category: 'Foto',
    notes: 'Nikon D750 o świcie',
    done: true,
  },
];

describe('ItineraryTab', () => {
  it('renders day groups, filters by day and photo/food quick filters', async () => {
    const user = userEvent.setup();
    render(
      <ItineraryTab
        items={SAMPLE_ITEMS}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Zrobione 1 z 2 (50%)')).toBeInTheDocument();
    expect(screen.getByText('Kolacja Kimbap')).toBeInTheDocument();
    expect(screen.getByText('Bukchon Hanok Village')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dzień 1' }));
    expect(screen.getByText('Kolacja Kimbap')).toBeInTheDocument();
    expect(screen.queryByText('Bukchon Hanok Village')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Wszystkie dni' }));
    await user.click(screen.getByRole('button', { name: /Jedzenie \(Solo \/ Honbap\)/i }));
    expect(screen.getByText('Kolacja Kimbap')).toBeInTheDocument();
    expect(screen.queryByText('Bukchon Hanok Village')).not.toBeInTheDocument();
    expect(screen.getByText(/Filtr solo \(honbap\)/i)).toBeInTheDocument();
  });

  it('toggles done checkbox and creates a new itinerary item', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onUpdate = vi.fn();

    render(
      <ItineraryTab
        items={SAMPLE_ITEMS}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Oznacz jako zrobione: Kolacja Kimbap' }));
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ id: 'it1', done: true }));

    await user.click(screen.getByRole('button', { name: 'Dodaj punkt planu' }));
    await user.type(screen.getByPlaceholderText('Tytuł / miejsce w Seulu...'), 'Seongsu-dong');
    await user.click(screen.getByRole('button', { name: /^Dodaj$/i }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Seongsu-dong', done: false })
    );
  });

  it('keeps overnight Polish-clock flight segments at the end of Day 1 and shows day title', () => {
    const flightItems = [
      {
        id: 'f1',
        day: 1,
        date: '2027-02-16',
        time: '05:15',
        title: 'Pobudka',
        district: 'Gdańsk',
        category: 'Transport',
        notes: '',
        done: false,
      },
      {
        id: 'f2',
        day: 1,
        date: '2027-02-16',
        time: '01:30–04:25 (wg „polskiego zegara”)',
        title: 'Wybudzenie przed lądowaniem',
        district: 'HEL → ICN',
        category: 'Transport',
        notes: '',
        done: false,
      },
    ];

    render(
      <ItineraryTab
        items={flightItems}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText(/Wyjazd z buforem i „polski zegar” w locie/)).toBeInTheDocument();
    const titles = screen.getAllByText(/Pobudka|Wybudzenie przed lądowaniem/).map((el) => el.textContent);
    expect(titles).toEqual(['Pobudka', 'Wybudzenie przed lądowaniem']);
  });
});
