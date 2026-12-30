import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import CalculatorTab from './CalculatorTab';

describe('CalculatorTab', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('converts KRW to PLN and PLN to KRW bidirectionally', async () => {
    const user = userEvent.setup();
    render(<CalculatorTab />);

    const krwInput = screen.getByLabelText('Kwota w KRW');
    const plnInput = screen.getByLabelText('Kwota w PLN');

    await user.clear(krwInput);
    await user.type(krwInput, '72000');
    expect(plnInput).toHaveValue(200);

    await user.clear(plnInput);
    await user.type(plnInput, '50');
    expect(krwInput).toHaveValue(18000);
  });

  it('applies quick KRW amount buttons', async () => {
    const user = userEvent.setup();
    render(<CalculatorTab />);

    await user.click(screen.getByRole('button', { name: /50\s*000\s*₩/ }));
    expect(screen.getByLabelText('Kwota w KRW')).toHaveValue(50000);
  });
});
