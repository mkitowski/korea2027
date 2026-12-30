import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import JetLagTab from './JetLagTab';

const SAMPLE_ITEMS = [
  {
    id: 'jl1',
    stage: 'Przed wylotem',
    dayLabel: 'D-2',
    timeWindow: '21:00–05:00 PL',
    action: 'Przesuń sen o 1h wcześniej',
    notes: 'Brak kofeiny po 13:00',
    done: false,
  },
  {
    id: 'jl2',
    stage: 'W trakcie lotu',
    dayLabel: 'HEL → ICN',
    timeWindow: 'Noc KST',
    action: 'Śpij po starcie',
    notes: 'Opaska + zatyczki',
    done: true,
  },
  {
    id: 'jl3',
    stage: 'Pierwsze dni w Seulu',
    dayLabel: 'Dzień 1',
    timeWindow: 'Do 21:30 KST',
    action: 'Spacer w świetle dziennym',
    notes: 'Bez długich drzemek',
    done: false,
  },
];

describe('JetLagTab', () => {
  it('renders all three adaptation stages and progress', () => {
    render(
      <JetLagTab
        items={SAMPLE_ITEMS}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Wykonano 1 z 3 (33%)')).toBeInTheDocument();
    expect(screen.getByText('Przed wylotem')).toBeInTheDocument();
    expect(screen.getByText('W trakcie lotu')).toBeInTheDocument();
    expect(screen.getByText('Pierwsze dni w Seulu')).toBeInTheDocument();
    expect(screen.getByText('Przesuń sen o 1h wcześniej')).toBeInTheDocument();
  });

  it('toggles step completion and adds a new jet lag step', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();
    const onUpdate = vi.fn();

    render(
      <JetLagTab
        items={SAMPLE_ITEMS}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Oznacz jako wykonane: Przesuń sen o 1h wcześniej' }));
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ id: 'jl1', done: true }));

    await user.click(screen.getByRole('button', { name: 'Dodaj krok jet lag' }));
    await user.type(screen.getByPlaceholderText('Zalecana czynność...'), 'Kawa do 14:00 KST');
    await user.click(screen.getByRole('button', { name: /^Dodaj$/i }));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'Kawa do 14:00 KST', done: false })
    );
  });
});
