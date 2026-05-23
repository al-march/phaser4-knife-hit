import knife from '../../../assets/knife1.png';
import styles from './KnifeIcon.module.css';
import type { FC } from "react";

interface Props {
  active: boolean;
}

export const KnifeIcon: FC<Props> = ({ active }) => {
  return (
    <img src={knife} className={`${styles.icon} ${active ? styles.active : styles.used}`} alt="knife" />
  );
};