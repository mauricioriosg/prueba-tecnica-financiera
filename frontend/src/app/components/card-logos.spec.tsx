import React from 'react';
import { render, screen } from '@testing-library/react';
import { CardLogos } from './CardLogos';

describe('CardLogos', () => {
  it('renders the VISA and Mastercard marks', () => {
    render(<CardLogos />);
    expect(screen.getByTestId('card-logos')).toBeInTheDocument();
    expect(screen.getByTestId('logo-visa')).toHaveTextContent('VISA');
    expect(screen.getByTestId('logo-mastercard')).toHaveAttribute('aria-label', 'Mastercard');
  });
});
