import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TimelineTab from './TimelineTab';

const SAMPLE_TASKS = [
  { id: 't2', date: '2026-12-25', task: 'Kupić eSIM', category: 'Łączność', status: 'Do zrobienia' },
  { id: 't1', date: '2026-12-10', task: 'Kupić bilety', category: 'Logistyka', status: 'Gotowe' },
];

describe('TimelineTab', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date('2026-12-19T10:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders sorted tasks, "Tu jesteśmy" marker, and next task badge', () => {
    render(
      <TimelineTab
        items={SAMPLE_TASKS}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Tu jesteśmy')).toBeInTheDocument();
    expect(screen.getByText('Dzisiaj · 19.12.2026')).toBeInTheDocument();
    expect(screen.getByText('Kolejny punkt: za 6 dni')).toBeInTheDocument();
    expect(screen.getByText('Następny')).toBeInTheDocument();
    expect(screen.getByText('Kupić bilety')).toBeInTheDocument();
    expect(screen.getByText('Kupić eSIM')).toBeInTheDocument();
  });

  it('renders empty state when there are no tasks', () => {
    render(
      <TimelineTab
        items={[]}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Brak zadań na osi czasu')).toBeInTheDocument();
    expect(screen.getByText('Wszystkie zaplanowane punkty za Tobą')).toBeInTheDocument();
  });

  it('adds a new task', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onCreate = vi.fn();

    render(
      <TimelineTab
        items={[]}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Dodaj zadanie' }));
    await user.type(screen.getByPlaceholderText('Zadanie przed wyjazdem...'), 'Rezerwacja hotelu');
    await user.click(screen.getByTitle('Dodaj'));

    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        task: 'Rezerwacja hotelu',
        category: 'Logistyka',
        status: 'Do zrobienia',
        date: '2026-12-19',
      })
    );
  });

  it('updates task status via select dropdown', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onUpdate = vi.fn();

    render(
      <TimelineTab
        items={[SAMPLE_TASKS[0]]}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    const selects = screen.getAllByRole('combobox');
    const itemStatusSelect = selects[0];
    await user.selectOptions(itemStatusSelect, 'W toku');

    expect(onUpdate).toHaveBeenCalledWith({
      ...SAMPLE_TASKS[0],
      status: 'W toku',
    });
  });

  it('edits and deletes a task', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onUpdate = vi.fn();
    const onDelete = vi.fn();

    render(
      <TimelineTab
        items={[SAMPLE_TASKS[0]]}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    );

    await user.click(screen.getByTitle('Edytuj'));
    const editInput = screen.getByDisplayValue('Kupić eSIM');
    await user.clear(editInput);
    await user.type(editInput, 'Kupić eSIM LG U+');
    await user.click(screen.getByTitle('Zapisz'));

    expect(onUpdate).toHaveBeenCalledWith({
      ...SAMPLE_TASKS[0],
      task: 'Kupić eSIM LG U+',
    });

    await user.click(screen.getByTitle('Usuń'));
    expect(onDelete).toHaveBeenCalledWith('t2');
  });
});
