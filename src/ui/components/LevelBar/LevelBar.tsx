import type { FC } from 'react';
import styles from './LevelBar.module.css';

interface Props {
  total: number;
  current: number;
}

export const LevelBar: FC<Props> = ({ total, current }) => {
  return (
    <section className={styles.levelBar}>
      {Array.from({ length: total }).map((_, index) => {
        const isActive = index <= current;

        return (
          <div
            key={index}
            className={`${styles.level} ${isActive ? styles.active : ''}`}
          >
          </div>
        );
      })}
    </section>
  );
};