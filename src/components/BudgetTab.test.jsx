import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BudgetTab from './BudgetTab';

const SAMPLE_BUDGET = [
  {
    id: 'b1',
    category: 'Transport',
    item: 'Loty',
    estimated: 3000,
    actual: 2800,
    currency: 'PLN',
    note: 'Finnair',
  },
  {
    id: 'b2',
    category: 'Noclegi',
    item: 'Hotel Seul',
    estimated: 1000,
    actual: 1500,
    currency: 'PLN',
    note: '',
  },
];

describe('BudgetTab', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders summary totals including negative remaining balance', () => {
    render(
      <BudgetTab
        items={SAMPLE_BUDGET}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Suma planowana')).toBeInTheDocument();
    expect(screen.getByText('4000 PLN')).toBeInTheDocument();
    expect(screen.getByText('4300 PLN')).toBeInTheDocument();
    const remaining = screen.getByText('-300 PLN');
    expect(remaining).toBeInTheDocument();
    expect(remaining).toHaveClass('text-rose-600');
  });

  it('adds a new budget item and resets form', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(
      <BudgetTab
        items={[]}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Dodaj pozycję budżetu' }));
    await user.type(screen.getByPlaceholderText('Element (np. Loty)'), 'Karta T-money');
    await user.type(screen.getByPlaceholderText('Plan'), '200');
    await user.type(screen.getByPlaceholderText('Wydane'), '150');
    await user.type(screen.getByPlaceholderText('Notatka'), 'Metro i autobusy');
    await user.click(screen.getByTitle('Dodaj pozycję'));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        category: 'Transport',
        item: 'Karta T-money',
        estimated: 200,
        actual: 150,
        currency: 'PLN',
        note: 'Metro i autobusy',
      })
    );
  });

  it('updates amounts on blur', () => {
    const onUpdate = vi.fn();

    render(
      <BudgetTab
        items={[SAMPLE_BUDGET[0]]}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    const actualInputs = screen.getAllByDisplayValue('2800');
    fireEvent.change(actualInputs[0], { target: { value: '2950' } });
    fireEvent.blur(actualInputs[0]);

    expect(onUpdate).toHaveBeenCalledWith({
      ...SAMPLE_BUDGET[0],
      actual: 2950,
    });
  });

  it('deletes a budget item and renders empty state when list is empty', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    const { rerender } = render(
      <BudgetTab
        items={[SAMPLE_BUDGET[0]]}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={onDelete}
      />
    );

    const deleteButtons = screen.getAllByTitle('Usuń');
    await user.click(deleteButtons[0]);
    expect(onDelete).toHaveBeenCalledWith('b1');

    rerender(
      <BudgetTab
        items={[]}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={onDelete}
      />
    );

    expect(screen.getAllByText('Brak pozycji w budżecie').length).toBeGreaterThan(0);
  });

  it('sums KRW items in PLN', () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        date: 'test',
        rates: { KRW: 360 },
      }),
    });

    render(
      <BudgetTab
        items={[
          {
            id: 'b3',
            category: 'Jedzenie',
            item: 'Street food',
            estimated: 36000,
            actual: 10800,
            currency: 'KRW',
            note: '',
          },
        ]}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('100 PLN')).toBeInTheDocument();
    expect(screen.getByText('30 PLN')).toBeInTheDocument();
    expect(screen.getByText('70 PLN')).toBeInTheDocument();
  });
});
