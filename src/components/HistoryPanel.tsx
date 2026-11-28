import { useState } from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import { CalcHistoryEntry, filterHistory } from "../lib/history";

type Props = {
  history: CalcHistoryEntry[];
  onReuse: (entry: CalcHistoryEntry) => void;
  onClear: () => void;
  onToggleFavorite: (entry: CalcHistoryEntry) => void;
  onShare: (entry: CalcHistoryEntry) => void;
};

/**
 * 計算履歴パネル。
 * 各行をクリックすると、その式を入力欄に戻して再利用（再編集）できる。
 * 検索・お気に入り絞り込み・お気に入り切替・URL共有に対応。
 */
const HistoryPanel = ({ history, onReuse, onClear, onToggleFavorite, onShare }: Props) => {
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const visible = filterHistory(history, query, favoritesOnly);
  return (
    <Paper sx={{ width: "100%", mt: 2, p: 1.5 }} data-testid="history-panel">
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          計算履歴
        </Typography>
        <Button
          type="button"
          size="small"
          color="error"
          variant="outlined"
          onClick={onClear}
          disabled={history.length === 0}
        >
          全消去
        </Button>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <TextField
          size="small"
          label="履歴を検索"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ flex: 1 }}
        />
        <FormControlLabel
          control={
            <Checkbox
              size="small"
              checked={favoritesOnly}
              onChange={(e) => setFavoritesOnly(e.target.checked)}
            />
          }
          label="★のみ"
        />
      </Box>
      {history.length === 0 ? (
        <Typography variant="caption" color="text.secondary">
          まだ履歴がありません。計算するとここに残ります。
        </Typography>
      ) : visible.length === 0 ? (
        <Typography variant="caption" color="text.secondary">
          条件に合う履歴がありません。
        </Typography>
      ) : (
        <Box component="ul" sx={{ maxHeight: "10rem", overflow: "auto", m: 0, p: 0, listStyle: "none" }}>
          {visible.map((entry, i) => (
            <li key={`${entry.createdAt}-${i}`} style={{ display: "flex", alignItems: "center" }}>
              <Button
                type="button"
                fullWidth
                onClick={() => onReuse(entry)}
                title="クリックでこの式を再利用"
                sx={{ justifyContent: "flex-start", textTransform: "none", py: 0.5, px: 1, flex: 1 }}
              >
                <span style={{ wordBreak: "break-all", textAlign: "left" }}>
                  {entry.expression}
                  <span style={{ color: "#65a30d" }}> ={entry.result}</span>
                </span>
              </Button>
              <Button
                type="button"
                size="small"
                aria-label={entry.favorite ? "お気に入りを解除" : "お気に入りに追加"}
                aria-pressed={!!entry.favorite}
                onClick={() => onToggleFavorite(entry)}
                sx={{ minWidth: "2rem", color: entry.favorite ? "#eab308" : undefined }}
              >
                {entry.favorite ? "★" : "☆"}
              </Button>
              <Button
                type="button"
                size="small"
                aria-label="この式をURLで共有"
                onClick={() => onShare(entry)}
                sx={{ minWidth: "2.5rem" }}
              >
                共有
              </Button>
            </li>
          ))}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
        キーボード入力対応：数字・四則演算・括弧・%・!、p=π、Enter=計算、Backspace=BS、Esc=CLR
      </Typography>
    </Paper>
  );
};

export default HistoryPanel;
