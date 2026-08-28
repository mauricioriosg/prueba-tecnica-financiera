import React from 'react';
import styles from './Spinner.module.css';

export interface SpinnerProps {
  label?: string;
  size?: number;
}

export function Spinner({ label = 'Cargando...', size = 20 }: SpinnerProps) {
  return (
    <span
      className={styles.spinner}
      role="status"
      aria-label={label}
      style={{ width: size, height: size }}
    >
      <span className={styles.ring} />
    </span>
  );
}
