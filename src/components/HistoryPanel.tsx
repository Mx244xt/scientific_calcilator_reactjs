import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import { CalcHistoryEntry } from "../lib/history";

type Props = {
  history: CalcHistoryEntry[];
  onReuse: (entry: CalcHistoryEntry) => void;
  onClear: () => void;
};

/**
 * 計算履歴パネル。
 * 各行をクリックすると、その式を入力欄に戻して再利用できる。
 * MUI コンポーネントで構成し、ライト/ダークテーマが適用されるようにしている。
 */
const HistoryPanel = ({ history, onReuse, onClear }: Props) => {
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
      {history.length === 0 ? (
        <Typography variant="caption" color="text.secondary">
          まだ履歴がありません。計算するとここに残ります。
        </Typography>
      ) : (
        <Box component="ul" sx={{ maxHeight: "10rem", overflow: "auto", m: 0, p: 0, listStyle: "none" }}>
          {history.map((entry, i) => (
            <li key={`${entry.createdAt}-${i}`}>
              <Button
                type="button"
                fullWidth
                onClick={() => onReuse(entry)}
                title="クリックでこの式を再利用"
                sx={{ justifyContent: "flex-start", textTransform: "none", py: 0.5, px: 1 }}
              >
                <span style={{ wordBreak: "break-all", textAlign: "left" }}>
                  {entry.expression}
                  <span style={{ color: "#65a30d" }}> ={entry.result}</span>
                </span>
              </Button>
            </li>
          ))}
        </Box>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
        キーボード入力対応：数字・四則演算・括弧、Enter=計算、Backspace=BS、Esc=CLR
      </Typography>
    </Paper>
  );
};

export default HistoryPanel;
