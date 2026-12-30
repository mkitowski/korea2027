import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import PackingTab from './PackingTab';

const SAMPLE_ITEMS = [
  { id: '1', name: 'Paszport', category: 'Dokumenty', packed: true },
  { id: '2', name: 'Powerbank', category: 'Elektronika', packed: false },
  { id: '3', name: 'Kurtka', category: 'Ubrania', packed: false },
  { id: '4', name: 'Apteczka', category: 'Inne', packed: false },
  { id: '5', name: 'Statyw', category: 'Foto', packed: false },
];

describe('PackingTab', () => {
  it('renders progress summary and grouped categories including extra category', () => {
    render(
      <PackingTab
        items={SAMPLE_ITEMS}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Postęp pakowania')).toBeInTheDocument();
    expect(screen.getByText('Spakowano 1 z 5 (20%)')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Dokumenty' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Elektronika' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pozostałe' })).toBeInTheDocument();
    expect(screen.getByText('Statyw')).toBeInTheDocument();
  });

  it('adds a new item with selected category and clears input', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(
      <PackingTab
        items={[]}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Dodaj rzecz' }));
    const input = screen.getByPlaceholderText('Dodaj rzecz do spakowania...');
    const select = screen.getByRole('combobox');

    await user.type(input, 'Adapter typu C');
    await user.selectOptions(select, 'Elektronika');
    await user.click(screen.getByRole('button', { name: /Dodaj/i }));

    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Adapter typu C',
        category: 'Elektronika',
        packed: false,
      })
    );
    expect(screen.queryByPlaceholderText('Dodaj rzecz do spakowania...')).not.toBeInTheDocument();
  });

  it('does not add empty or whitespace-only item', async () => {
    const user = userEvent.setup();
    const onCreate = vi.fn();

    render(
      <PackingTab
        items={[]}
        onCreate={onCreate}
        onUpdate={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Dodaj rzecz' }));
    await user.type(screen.getByPlaceholderText('Dodaj rzecz do spakowania...'), '   ');
    await user.click(screen.getByRole('button', { name: /Dodaj/i }));

    expect(onCreate).not.toHaveBeenCalled();
  });

  it('toggles packed state when checkbox is clicked', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();

    render(
      <PackingTab
        items={[SAMPLE_ITEMS[1]]}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByRole('checkbox'));
    expect(onUpdate).toHaveBeenCalledWith({
      ...SAMPLE_ITEMS[1],
      packed: true,
    });
  });

  it('edits an item and saves or cancels changes', async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();

    render(
      <PackingTab
        items={[SAMPLE_ITEMS[0]]}
        onCreate={vi.fn()}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
      />
    );

    await user.click(screen.getByTitle('Edytuj'));
    const editInput = screen.getByDisplayValue('Paszport');
    await user.clear(editInput);
    await user.type(editInput, 'Paszport biometryczny');
    await user.click(screen.getByTitle('Zapisz'));

    expect(onUpdate).toHaveBeenCalledWith({
      ...SAMPLE_ITEMS[0],
      name: 'Paszport biometryczny',
    });

    await user.click(screen.getByTitle('Edytuj'));
    await user.click(screen.getByTitle('Anuluj'));
    expect(screen.queryByTitle('Zapisz')).not.toBeInTheDocument();
  });

  it('deletes an item when delete button is clicked', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <PackingTab
        items={[SAMPLE_ITEMS[0]]}
        onCreate={vi.fn()}
        onUpdate={vi.fn()}
        onDelete={onDelete}
      />
    );

    await user.click(screen.getByTitle('Usuń'));
    expect(onDelete).toHaveBeenCalledWith('1');
  });
});
