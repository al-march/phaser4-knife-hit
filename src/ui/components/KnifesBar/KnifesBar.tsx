import type { FC } from "react";
import styles from './KnifesBar.module.css';
import { KnifeIcon } from "../KnifeIcon/KnifeIcon";

interface Props {
  count: number;
  current: number;
}

export const KnifesBar: FC<Props> = ({ count, current }) => {

  if (count === 0) {
    return;
  }

  return (
    <section className={styles.knifesBar}>
      {Array.from({ length: count }).map((_, index) => {
        const isActive = index < current;

        return (
          <div
            key={index}
            className={styles.knife}
          >
            <KnifeIcon active={isActive} />
          </div>
        );
      })}
    </section>
  );
};