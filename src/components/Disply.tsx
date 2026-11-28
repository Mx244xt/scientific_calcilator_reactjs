import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { formatExpression } from "../lib/format";

type Props = {
  displayText: string[][];
}

const Disply = ({ displayText }: Props) => {
  const theme = useTheme();
  const scrollBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollBottomRef.current) {
      scrollBottomRef.current.scrollIntoView({ behavior: "auto" });
    }
  }, [displayText]);
  const isDark = theme.palette.mode === "dark";
  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="計算式と結果"
      id="disp"
      sx={{
        width: "100%",
        height: "10rem",
        padding: "0.75rem",
        // ライト時は従来の黄緑、ダーク時は黒地に白文字（旧DOM直接操作時の見た目を踏襲）
        backgroundColor: isDark ? "#000000" : "#dcfce7",
        color: isDark ? "#ffffff" : "#000000",
        borderRadius: "0.75rem",
        overflow: "auto",
        border: isDark ? "1px solid #ffffff" : "2px solid #ffffff",
      }}
    >
      {displayText.map((items, i) => {
        // 行内のトークンを連結し、数値に桁区切りを入れて表示する（長い式は折り返し＋スクロール）
        const line = formatExpression(items.join(""));
        return (
          <div key={i} className="flex flex-wrap">
            <div ref={i === displayText.length - 1 ? scrollBottomRef : undefined} className="">
              <p className="text-3xl break-all">{line}</p>
            </div>
          </div>)
      })}
    </Box>
  )
}

export default Disply
