import { useMemo, useState } from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import {
  buildGraphSegments,
  parseGraphExpression,
  sampleGraph,
  GraphPoint,
} from "../lib/graph";

const WIDTH = 600;
const HEIGHT = 300;
const PADDING = { top: 12, right: 12, bottom: 28, left: 44 };
const TICKS = 5;

const formatTick = (v: number): string => {
  if (Math.abs(v) < 1e-10) return "0";
  return String(Number(v.toPrecision(4)));
};

type Applied = { expression: string; xMin: number; xMax: number };

type ChartResult =
  | { segments: GraphPoint[][]; yMin: number; yMax: number; error: "" }
  | { error: string };

/**
 * グラフ描画パネル。y = f(x) の式を SVG で描く。
 * 三角関数はラジアン（RAD）固定で、電卓本体の DEG/RAD 設定とは連動しない。
 * 電卓の下、履歴・単位換算パネルの下に置く独立パネル。
 */
const GraphPanel = () => {
  const theme = useTheme();
  const [expression, setExpression] = useState("sin(x)");
  const [xMinInput, setXMinInput] = useState("-10");
  const [xMaxInput, setXMaxInput] = useState("10");
  const [applied, setApplied] = useState<Applied>({
    expression: "sin(x)",
    xMin: -10,
    xMax: 10,
  });
  const [rangeError, setRangeError] = useState("");

  const handleDraw = () => {
    const xMin = Number(xMinInput);
    const xMax = Number(xMaxInput);
    if (
      xMinInput.trim() === "" ||
      xMaxInput.trim() === "" ||
      Number.isNaN(xMin) ||
      Number.isNaN(xMax) ||
      xMin >= xMax
    ) {
      setRangeError("x の範囲は 最小 < 最大 で数値を入力してください");
      return;
    }
    setRangeError("");
    setApplied({ expression, xMin, xMax });
  };

  const chart: ChartResult = useMemo(() => {
    try {
      const ast = parseGraphExpression(applied.expression);
      const points = sampleGraph(ast, applied.xMin, applied.xMax, 201);
      const segments = buildGraphSegments(points);
      const finite = points.filter((p): p is GraphPoint => p !== null);
      if (finite.length === 0) {
        return { error: "この範囲では描画できる点がありません" };
      }
      let yMin = Math.min(...finite.map((p) => p.y));
      let yMax = Math.max(...finite.map((p) => p.y));
      if (yMin === yMax) {
        yMin -= 1;
        yMax += 1;
      }
      const pad = (yMax - yMin) * 0.1;
      yMin -= pad;
      yMax += pad;
      return { segments, yMin, yMax, error: "" as const };
    } catch (e) {
      return {
        error: e instanceof Error ? e.message : "式を解釈できません",
      };
    }
  }, [applied]);

  const plotW = WIDTH - PADDING.left - PADDING.right;
  const plotH = HEIGHT - PADDING.top - PADDING.bottom;
  const toPx = (x: number) =>
    PADDING.left + ((x - applied.xMin) / (applied.xMax - applied.xMin)) * plotW;
  const toPy = (y: number) =>
    chart.error === "" && "yMin" in chart
      ? PADDING.top + (1 - (y - chart.yMin) / (chart.yMax - chart.yMin)) * plotH
      : 0;

  const axisColor = theme.palette.text.secondary;
  const gridColor = theme.palette.divider;
  const lineColor = theme.palette.primary.main;

  const xTicks = Array.from({ length: TICKS + 1 }, (_, i) =>
    applied.xMin + ((applied.xMax - applied.xMin) * i) / TICKS
  );
  const yTicks =
    chart.error === "" && "yMin" in chart
      ? Array.from(
          { length: TICKS + 1 },
          (_, i) => chart.yMin + ((chart.yMax - chart.yMin) * i) / TICKS
        )
      : [];

  return (
    <Paper sx={{ width: "100%", mt: 2, p: 2 }} data-testid="graph-panel">
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        グラフ描画
      </Typography>
      <Box sx={{ display: "flex", gap: 1, mb: 1.5 }}>
        <TextField
          size="small"
          label="式 y = f(x)"
          value={expression}
          onChange={(e) => setExpression(e.target.value)}
          sx={{ flex: 2 }}
        />
        <TextField
          size="small"
          label="x 最小"
          value={xMinInput}
          onChange={(e) => setXMinInput(e.target.value)}
          inputProps={{ inputMode: "decimal" }}
          sx={{ flex: 1 }}
        />
        <TextField
          size="small"
          label="x 最大"
          value={xMaxInput}
          onChange={(e) => setXMaxInput(e.target.value)}
          inputProps={{ inputMode: "decimal" }}
          sx={{ flex: 1 }}
        />
        <Button variant="contained" onClick={handleDraw}>
          描画
        </Button>
      </Box>
      {(rangeError || chart.error) && (
        <Typography variant="body2" color="error" sx={{ mb: 1 }}>
          {rangeError || chart.error}
        </Typography>
      )}
      {chart.error === "" && "segments" in chart && (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{ width: "100%", height: "auto", display: "block" }}
          role="img"
          aria-label={`グラフ: y = ${applied.expression}`}
        >
          {/* グリッドと目盛り */}
          {xTicks.map((v, i) => (
            <g key={`x-${i}`}>
              <line
                x1={toPx(v)}
                y1={PADDING.top}
                x2={toPx(v)}
                y2={PADDING.top + plotH}
                stroke={gridColor}
                strokeWidth={1}
              />
              <text
                x={toPx(v)}
                y={HEIGHT - 8}
                fontSize={10}
                textAnchor="middle"
                fill={axisColor}
              >
                {formatTick(v)}
              </text>
            </g>
          ))}
          {yTicks.map((v, i) => (
            <g key={`y-${i}`}>
              <line
                x1={PADDING.left}
                y1={toPy(v)}
                x2={PADDING.left + plotW}
                y2={toPy(v)}
                stroke={gridColor}
                strokeWidth={1}
              />
              <text
                x={PADDING.left - 4}
                y={toPy(v) + 3}
                fontSize={10}
                textAnchor="end"
                fill={axisColor}
              >
                {formatTick(v)}
              </text>
            </g>
          ))}
          {/* x=0 / y=0 の軸を強調 */}
          {applied.xMin < 0 && applied.xMax > 0 && (
            <line
              x1={toPx(0)}
              y1={PADDING.top}
              x2={toPx(0)}
              y2={PADDING.top + plotH}
              stroke={axisColor}
              strokeWidth={1.5}
            />
          )}
          {chart.yMin < 0 && chart.yMax > 0 && (
            <line
              x1={PADDING.left}
              y1={toPy(0)}
              x2={PADDING.left + plotW}
              y2={toPy(0)}
              stroke={axisColor}
              strokeWidth={1.5}
            />
          )}
          {/* 曲線（不連続点では線を切る） */}
          {chart.segments.map((seg, i) =>
            seg.length === 1 ? (
              <circle
                key={i}
                cx={toPx(seg[0].x)}
                cy={toPy(seg[0].y)}
                r={2}
                fill={lineColor}
              />
            ) : (
              <path
                key={i}
                d={seg
                  .map(
                    (p, j) =>
                      `${j === 0 ? "M" : "L"}${toPx(p.x).toFixed(2)},${toPy(p.y).toFixed(2)}`
                  )
                  .join(" ")}
                fill="none"
                stroke={lineColor}
                strokeWidth={2}
              />
            )
          )}
        </svg>
      )}
      <Typography variant="caption" color="text.secondary">
        対応: 四則演算、^、括弧、pi / e、sin cos tan asin acos atan log（常用） ln
        sqrt exp abs。三角関数はラジアン（RAD）固定です
      </Typography>
    </Paper>
  );
};

export default GraphPanel;
