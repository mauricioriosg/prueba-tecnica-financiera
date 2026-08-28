import React from 'react';
import styles from './Alert.module.css';

export type AlertVariant = 'error' | 'success' | 'warning' | 'info';

export interface AlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
  role?: string;
}

export function Alert({ variant = 'info', children, role }: AlertProps) {
  const resolvedRole =
    role ?? (variant === 'error' || variant === 'warning' ? 'alert' : 'status');
  return (
    <div className={[styles.alert, styles[variant]].join(' ')} role={resolvedRole}>
      {children}
    </div>
  );
}
