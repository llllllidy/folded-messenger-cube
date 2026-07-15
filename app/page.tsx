"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Axis = "row" | "col";
type Direction = -1 | 1;

type Tile = {
  biome: number;
  id: string;
};

const BIOMES = ["苔原", "霜谷", "余烬", "潮汐"];

function solvedWorld(): Tile[][] {
  return Array.from({ length: 4 }, (_, face) =>
    Array.from({ length: 9 }, (_, index) => ({
      biome: face,
      id: `${face}-${index}`,
    })),
  );
}

function rotateSlice(
  world: Tile[][],
  axis: Axis,
  layer: number,
  direction: Direction,
): Tile[][] {
  const next = world.map((face) => face.slice());

  for (let face = 0; face < 4; face += 1) {
    const sourceFace = (face - direction + 4) % 4;
    for (let position = 0; position < 3; position += 1) {
      const index = axis === "row" ? layer * 3 + position : position * 3 + layer;
      next[face][index] = world[sourceFace][index];
    }
  }

  return next;
}

function scrambledWorld(): Tile[][] {
  const moves: Array<[Axis, number, Direction]> = [
    ["row", 0, 1],
    ["col", 2, -1],
    ["row", 2, 1],
    ["col", 0, 1],
    ["row", 1, -1],
  ];

  return moves.reduce(
    (world, [axis, layer, direction]) =>
      rotateSlice(world, axis, layer, direction),
    solvedWorld(),
  );
}

function TileCell({
  tile,
  index,
  miniature = false,
  courier = false,
}: {
  tile: Tile;
  index: number;
  miniature?: boolean;
  courier?: boolean;
}) {
  const row = Math.floor(index / 3);
  const col = index % 3;

  return (
    <div
      className={`tile biome-${tile.biome}${miniature ? " miniature-tile" : ""}`}
      data-row={row}
      data-col={col}
      aria-label={`${BIOMES[tile.biome]}地图块`}
    >
      {!miniature && (
        <>
          <span className="terrain terrain-one" />
          <span className="terrain terrain-two" />
          <span className="terrain terrain-three" />
          {courier && (
            <span className="courier" aria-label="地图上的信使">
              <span className="courier-head" />
              <span className="courier-body" />
              <span className="courier-pack" />
            </span>
          )}
        </>
      )}
    </div>
  );
}

function Cube({
  world,
  miniature = false,
  turning,
}: {
  world: Tile[][];
  miniature?: boolean;
  turning: string;
}) {
  const faceIndexes = [0, 1, 2];

  return (
    <div className={`${miniature ? "mini-cube-wrap" : "world-cube-wrap"}`}>
      <div className={`cube3d ${turning}`}>
        {faceIndexes.map((faceIndex, visualIndex) => (
          <div
            className={`cube-face cube-face-${["front", "right", "top"][visualIndex]}`}
            key={faceIndex}
          >
            {world[faceIndex].map((tile, index) => (
              <TileCell
                key={tile.id}
                tile={tile}
                index={index}
                miniature={miniature}
                courier={!miniature && faceIndex === 0 && index === 4}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [world, setWorld] = useState<Tile[][]>(() => scrambledWorld());
  const [axis, setAxis] = useState<Axis>("row");
  const [layer, setLayer] = useState(1);
  const [moves, setMoves] = useState(0);
  const [turning, setTurning] = useState("");
  const [intro, setIntro] = useState(true);
  const [hintOpen, setHintOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntro(false), 1250);
    return () => window.clearTimeout(timer);
  }, []);

  const solved = useMemo(
    () => world.every((face) => face.every((tile) => tile.biome === face[0].biome)),
    [world],
  );

  const makeMove = useCallback(
    (direction: Direction) => {
      if (turning || solved) return;
      const animation = `turning-${axis}-${layer} direction-${direction === 1 ? "forward" : "back"}`;
      setTurning(animation);
      window.setTimeout(() => {
        setWorld((current) => rotateSlice(current, axis, layer, direction));
        setMoves((current) => current + 1);
        setTurning("");
      }, 430);
    },
    [axis, layer, solved, turning],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (["1", "2", "3"].includes(event.key)) {
        setLayer(Number(event.key) - 1);
        return;
      }
      if (event.key === "a" || event.key === "ArrowLeft") {
        setAxis("row");
        makeMove(-1);
      }
      if (event.key === "d" || event.key === "ArrowRight") {
        setAxis("row");
        makeMove(1);
      }
      if (event.key === "w" || event.key === "ArrowUp") {
        setAxis("col");
        makeMove(-1);
      }
      if (event.key === "s" || event.key === "ArrowDown") {
        setAxis("col");
        makeMove(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [makeMove]);

  const reset = () => {
    setWorld(scrambledWorld());
    setMoves(0);
    setAxis("row");
    setLayer(1);
    setTurning("");
  };

  return (
    <main className="game-shell">
      <div className={`intro-screen ${intro ? "is-visible" : ""}`} aria-hidden={!intro}>
        <div className="envelope-mark"><span /></div>
        <p>正在折叠世界</p>
      </div>

      <div className="paper-edge paper-edge-top" />
      <div className="paper-edge paper-edge-bottom" />
      <div className="sky-scratches" aria-hidden="true" />

      <header className="game-header">
        <div>
          <p className="eyebrow">THE FOURFOLD · 信使档案 03</p>
          <h1>折叠信使</h1>
        </div>
        <button className="text-button" onClick={() => setHintOpen((open) => !open)}>
          {hintOpen ? "收起线索" : "查看线索"}
        </button>
      </header>

      <section className="mission-card" aria-live="polite">
        <span className="mission-number">{solved ? "✓" : "01"}</span>
        <div>
          <p>{solved ? "世界已重新连通" : "让四种地貌各自回到同一个面"}</p>
          <small>{solved ? `信使走过了 ${moves} 次折叠` : "转动掌中魔方，脚下的世界会一起移动"}</small>
        </div>
      </section>

      <section className={`hint-note ${hintOpen ? "is-open" : ""}`}>
        <span>倒着读打乱的痕迹：</span>
        <b>横2→ · 纵1↑ · 横3← · 纵3↓ · 横1←</b>
      </section>

      <section className="world-stage" aria-label="真实魔方地图">
        <div className="orbit orbit-one" />
        <div className="orbit orbit-two" />
        <div className="floating-shard shard-one" />
        <div className="floating-shard shard-two" />
        <div className="floating-shard shard-three" />
        <Cube world={world} turning={turning} />
        <div className="rear-world" aria-label="未显示的第四个面">
          <span className={`biome-dot biome-dot-${world[3][4].biome}`} />
          背面世界正在同步
        </div>
      </section>

      <aside className="controller" aria-label="掌中迷你魔方控制器">
        <div className="hand hand-left" />
        <div className="hand hand-right" />
        <div className="controller-copy">
          <span>掌中地图</span>
          <small>选择切片，再决定方向</small>
        </div>

        <Cube world={world} miniature turning={turning} />

        <div className="axis-switch" role="group" aria-label="选择旋转轴">
          <button className={axis === "row" ? "active" : ""} onClick={() => setAxis("row")}>横向</button>
          <button className={axis === "col" ? "active" : ""} onClick={() => setAxis("col")}>纵向</button>
        </div>

        <div className="layer-switch" role="group" aria-label="选择切片层">
          {[0, 1, 2].map((item) => (
            <button
              key={item}
              className={layer === item ? "active" : ""}
              onClick={() => setLayer(item)}
              aria-label={`选择第${item + 1}层`}
            >
              {item + 1}
            </button>
          ))}
        </div>

        <div className="direction-pad">
          {axis === "row" ? (
            <>
              <button onClick={() => makeMove(-1)} disabled={Boolean(turning) || solved} aria-label="向左转动">←</button>
              <button onClick={() => makeMove(1)} disabled={Boolean(turning) || solved} aria-label="向右转动">→</button>
            </>
          ) : (
            <>
              <button onClick={() => makeMove(-1)} disabled={Boolean(turning) || solved} aria-label="向上转动">↑</button>
              <button onClick={() => makeMove(1)} disabled={Boolean(turning) || solved} aria-label="向下转动">↓</button>
            </>
          )}
        </div>
      </aside>

      <footer className="game-footer">
        <span>移动 {String(moves).padStart(2, "0")}</span>
        <span className="keyboard-help">方向键 / WASD 转动 · 1 2 3 选层</span>
        <button className="text-button" onClick={reset}>重新打乱</button>
      </footer>

      {solved && (
        <div className="solved-toast" role="status">
          <span className="solved-seal">已送达</span>
          <h2>所有道路再次相遇</h2>
          <p>信使穿过四种天气，把最后一封信放回了门前。</p>
          <button onClick={reset}>再折一次世界</button>
        </div>
      )}
    </main>
  );
}
