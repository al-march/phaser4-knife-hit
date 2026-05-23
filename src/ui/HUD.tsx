import type { FC } from "react";
import { useGameStore } from "../store/game.store";
import { KnifesBar } from "./components/KnifesBar/KnifesBar";
import styles from "./HUD.module.css";
import { LevelBar } from "./components/LevelBar/LevelBar";

export const HUD: FC = () => {
  const { knifes, totalKnifes, level, totalLevels } = useGameStore();

  return (
    <>
      <div className={styles.top}>
        <LevelBar total={totalLevels} current={level} />
      </div>

      <div className={styles.leftBottom}>
        <KnifesBar count={totalKnifes} current={knifes} />
      </div>
    </>
  );
};