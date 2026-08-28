import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from './Modal';
import { Backdrop } from './Backdrop';

describe('Modal', () => {
  it('does not render anything when closed', () => {
    const { container } = render(
      <Modal open={false} onClose={() => undefined}>
        <span>closed-content</span>
      </Modal>,
    );
    expect(container.textContent).not.toContain('closed-content');
  });

  it('renders title + children and calls onClose', () => {
    const onClose = jest.fn();
    render(
      <Modal open title="Pago" onClose={onClose}>
        <button type="button" onClick={onClose}>
          cerrar
        </button>
      </Modal>,
    );

    expect(screen.getByText('Pago')).toBeInTheDocument();
    fireEvent.click(screen.getByText('cerrar'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Backdrop', () => {
  it('renders its children', () => {
    render(
      <Backdrop>
        <span>backdrop-content</span>
      </Backdrop>,
    );
    expect(screen.getByText('backdrop-content')).toBeInTheDocument();
  });
});
