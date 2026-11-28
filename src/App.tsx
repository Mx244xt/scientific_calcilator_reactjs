import { useEffect, useMemo, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import HomeScreen from "./screens/HomeScreen";
import {
  ThemeMode,
  createAppTheme,
  loadThemeMode,
  saveThemeMode,
} from "./lib/theme";
import {
  ButtonStyleMode,
  loadButtonStyleMode,
  saveButtonStyleMode,
} from "./lib/buttonStyle";

function App() {
  // テーマモードは App が保持し、localStorage に保存して再訪時に復元する
  const [mode, setMode] = useState<ThemeMode>(() => loadThemeMode());
  const theme = useMemo(() => createAppTheme(mode), [mode]);
  // ボタンスタイル（クラシック / フラット）も同様に App が保持し保存する
  const [buttonStyle, setButtonStyle] = useState<ButtonStyleMode>(() =>
    loadButtonStyleMode()
  );

  useEffect(() => {
    saveThemeMode(mode);
    // ページ全体の背景（index.css の背景画像）はテーマに合わせて CSS で切り替える
    document.body.dataset.theme = mode;
  }, [mode]);

  useEffect(() => {
    saveButtonStyleMode(buttonStyle);
  }, [buttonStyle]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Routes>
        <Route
          path="/"
          element={
            <HomeScreen
              themeMode={mode}
              onThemeModeChange={setMode}
              buttonStyle={buttonStyle}
              onButtonStyleChange={setButtonStyle}
            />
          }
        />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
