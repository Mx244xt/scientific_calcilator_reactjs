import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";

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
        return (
          <div key={i} className="flex flex-wrap">
            {items.map((item, j) => {
              return (
                <div key={j} ref={scrollBottomRef} className="">
                  <p className="text-3xl break-all">{item}</p>
                </div>
              )
            })}
          </div>)
      })}
    </Box>
  )
}

export default Disply
