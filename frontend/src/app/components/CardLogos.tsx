import React from 'react';
import styles from './CardLogos.module.css';

export function CardLogos() {
  return (
    <div data-testid="card-logos" className={styles.wrap}>
      <span data-testid="logo-visa" className={styles.visa}>
        VISA
      </span>
      <span data-testid="logo-mastercard" aria-label="Mastercard" className={styles.mastercard}>
        <span className={styles.mcRed} />
        <span className={styles.mcYellow} />
      </span>
    </div>
  );
}
