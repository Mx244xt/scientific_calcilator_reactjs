import { useMemo, useState } from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import {
  UNIT_CATEGORIES,
  UnitCategory,
  convertUnit,
  formatConvertedValue,
  getUnitsByCategory,
} from "../lib/units";

const DEFAULT_UNITS: Record<UnitCategory, { from: string; to: string }> = {
  length: { from: "m", to: "cm" },
  weight: { from: "kg", to: "g" },
  temperature: { from: "celsius", to: "fahrenheit" },
};

/**
 * 単位換算パネル。
 * 電卓の下、履歴パネルの下に置く独立パネルで、履歴とは競合しない。
 * MUI コンポーネントで作っているため、ライト/ダークテーマがそのまま適用される。
 */
const UnitConverter = () => {
  const [category, setCategory] = useState<UnitCategory>("length");
  const [fromUnit, setFromUnit] = useState(DEFAULT_UNITS.length.from);
  const [toUnit, setToUnit] = useState(DEFAULT_UNITS.length.to);
  const [input, setInput] = useState("1");

  const units = useMemo(() => getUnitsByCategory(category), [category]);

  const result = useMemo(() => {
    const value = Number(input);
    if (input.trim() === "" || Number.isNaN(value)) return "";
    try {
      return formatConvertedValue(convertUnit(value, fromUnit, toUnit));
    } catch {
      return "";
    }
  }, [input, fromUnit, toUnit]);

  const handleCategoryChange = (next: UnitCategory) => {
    setCategory(next);
    setFromUnit(DEFAULT_UNITS[next].from);
    setToUnit(DEFAULT_UNITS[next].to);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (result !== "") setInput(result);
  };

  const fromDef = units.find((u) => u.id === fromUnit);
  const toDef = units.find((u) => u.id === toUnit);

  return (
    <Paper sx={{ width: "100%", mt: 2, p: 2 }} data-testid="unit-converter">
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        単位換算
      </Typography>
      <TextField
        select
        fullWidth
        size="small"
        label="カテゴリ"
        value={category}
        onChange={(e) => handleCategoryChange(e.target.value as UnitCategory)}
        sx={{ mb: 1.5 }}
      >
        {UNIT_CATEGORIES.map((c) => (
          <MenuItem key={c.id} value={c.id}>
            {c.label}
          </MenuItem>
        ))}
      </TextField>
      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
        <TextField
          size="small"
          label="値"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          inputProps={{ inputMode: "decimal" }}
          sx={{ flex: 1 }}
        />
        <TextField
          select
          size="small"
          label="変換元"
          value={fromUnit}
          onChange={(e) => setFromUnit(e.target.value)}
          sx={{ flex: 1 }}
        >
          {units.map((u) => (
            <MenuItem key={u.id} value={u.id}>
              {u.symbol}（{u.label}）
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box
        sx={{
          display: "flex",
          gap: 1,
          alignItems: "flex-start",
          mt: 1.5,
        }}
      >
        <TextField
          size="small"
          label="結果"
          value={result}
          InputProps={{ readOnly: true }}
          sx={{ flex: 1 }}
        />
        <TextField
          select
          size="small"
          label="変換先"
          value={toUnit}
          onChange={(e) => setToUnit(e.target.value)}
          sx={{ flex: 1 }}
        >
          {units.map((u) => (
            <MenuItem key={u.id} value={u.id}>
              {u.symbol}（{u.label}）
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mt: 1.5,
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {result !== "" && fromDef && toDef
            ? `${input} ${fromDef.symbol} = ${result} ${toDef.symbol}`
            : "数値を入力すると換算します"}
        </Typography>
        <Button size="small" variant="outlined" onClick={handleSwap}>
          ⇄ 入れ替え
        </Button>
      </Box>
    </Paper>
  );
};

export default UnitConverter;
