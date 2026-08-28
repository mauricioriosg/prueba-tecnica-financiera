import React from 'react';
import styles from './Backdrop.module.css';

interface BackdropProps {
  children: React.ReactNode;
}

export function Backdrop({ children }: BackdropProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>{children}</div>
    </div>
  );
}
