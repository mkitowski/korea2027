import { beforeEach, describe, expect, it } from 'vitest';
import { fetchAll, mutateSheet } from './sheets';

describe('local Sheets adapter', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates, updates and deletes records while persisting local data', async () => {
    const initial = await fetchAll();
    expect(initial.Packing.length).toBeGreaterThan(0);

    const created = await mutateSheet('Packing', 'create', {
      item: { id: 'test-packing', name: 'Testowy przedmiot', category: 'Inne', packed: false },
    });
    expect(created.ok).toBe(true);

    let saved = await fetchAll();
    expect(saved.Packing).toContainEqual(
      expect.objectContaining({ id: 'test-packing', name: 'Testowy przedmiot', packed: false })
    );

    await mutateSheet('Packing', 'update', {
      item: { id: 'test-packing', name: 'Zmieniony przedmiot', category: 'Inne', packed: true },
    });
    saved = await fetchAll();
    expect(saved.Packing).toContainEqual(
      expect.objectContaining({ id: 'test-packing', name: 'Zmieniony przedmiot', packed: true })
    );

    await mutateSheet('Packing', 'delete', { id: 'test-packing' });
    saved = await fetchAll();
    expect(saved.Packing.some((item) => item.id === 'test-packing')).toBe(false);
  });

  it('normalizes boolean, numeric and identifier values from stored data', async () => {
    localStorage.setItem('trip_manager_data_v1', JSON.stringify({
      Packing: [{ id: 12, name: 'Kurtka', category: 'Ubrania', packed: 'TRUE' }],
      Timeline: [{ id: 3, date: '2027-02-10T12:00:00Z', task: 'Test', status: 'Do zrobienia' }],
      Itinerary: [{ id: 5, day: '2', date: '2027-02-21T00:00:00Z', time: '09:30', title: 'Pałac', district: 'Jongno', category: 'Foto', notes: '', done: 'TRUE' }],
      JetLag: [{ id: 6, stage: 'W trakcie lotu', dayLabel: 'HEL → ICN', timeWindow: 'Noc', action: 'Sen', notes: '', done: 'false' }],
      Budget: [{ id: 4, item: 'Hotel', estimated: '500', actual: '120', currency: undefined }],
    }));

    const data = await fetchAll();

    expect(data.Packing[0]).toMatchObject({ id: '12', packed: true });
    expect(data.Timeline[0]).toMatchObject({ id: '3', date: '2027-02-10' });
    expect(data.Itinerary[0]).toMatchObject({ id: '5', day: 2, date: '2027-02-21', done: true });
    expect(data.JetLag[0]).toMatchObject({ id: '6', done: false });
    expect(data.Budget[0]).toMatchObject({ id: '4', estimated: 500, actual: 120, currency: 'PLN' });
  });

  it('persists locations and normalizes their spreadsheet values', async () => {
    await mutateSheet('Locations', 'create', {
      item: {
        id: 'place-1',
        name: 'Kawiarnia',
        category: 'Jedzenie',
        lat: '37.5',
        lng: '126.9',
        note: '',
      },
    });

    const data = await fetchAll();

    expect(data.Locations).toContainEqual(
      expect.objectContaining({ id: 'place-1', name: 'Kawiarnia', lat: 37.5, lng: 126.9 })
    );
  });

  it('falls back to INITIAL_DATA when stored Itinerary or JetLag is empty', async () => {
    localStorage.setItem('trip_manager_data_v1', JSON.stringify({
      Packing: [],
      Timeline: [],
      Itinerary: [],
      JetLag: [],
      Budget: [],
    }));

    const data = await fetchAll();
    expect(data.Itinerary.length).toBe(55);
    expect(data.Itinerary[0].date).toBe('2027-02-16');
    expect(data.JetLag.length).toBeGreaterThan(0);
  });
});
