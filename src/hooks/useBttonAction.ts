import { useState } from "react";
import reversePolishNotaion from "../lib/reversePolishNotaion";
import rpnCalculation from "../lib/rpnCalculation";
import { CALCULATION_ERROR_DISPLAY } from "../lib/format";
import { buildShareUrl } from "../lib/share";
import { parseSharedExpression } from "../lib/share";
import {
  toggleFavorite,
  appendHistory,
  clearStoredHistory,
  loadHistory,
  saveHistory,
  CalcHistoryEntry,
} from "../lib/history";

const useBttonAction = () => {
  // URL パラメータ（?expr=...&disp=...）で共有された式があれば初期入力として復元する
  const shared = (() => {
    try {
      if (typeof window !== "undefined") {
        return parseSharedExpression(window.location.search);
      }
    } catch {
      // 復元できなくても通常起動する
    }
    return null;
  })();
  const [displaytexts, setDisplaytexts] = useState<string[][]>(
    shared ? [[shared.expression]] : [[]]
  );
  const [calcTexts, setCalcTexts] = useState<string[][]>(
    shared ? [[shared.calcExpression]] : [[]]
  );
  const [isAlt, setIsAlt] = useState<boolean>(true);
  const [ans, setAns] = useState<string>();
  const [dispHistory, setDispHistory] = useState<string[][]>([[]]);
  const [calcHistory, setCalcHistory] = useState<string[][]>([[]]);
  const [count, setCount] = useState<number>(0);
  // パネル表示用の計算履歴（localStorage に永続化される）
  const [history, setHistory] = useState<CalcHistoryEntry[]>(() => loadHistory());

  const toggleHistoryFavorite = (entry: CalcHistoryEntry) => {
    const nextHistory = toggleFavorite(history, entry.createdAt);
    setHistory(nextHistory);
    saveHistory(nextHistory);
  };

  // 履歴の式を URL パラメータ形式にしてクリップボードへコピーする（軽量な共有）
  const shareHistoryEntry = (entry: CalcHistoryEntry) => {
    try {
      const url = buildShareUrl(window.location.href, {
        calcExpression: entry.calcExpression,
        expression: entry.expression,
      });
      if (navigator.clipboard) {
        void navigator.clipboard.writeText(url);
      }
    } catch {
      // コピーできなくても計算自体は継続できるので無視する
    }
  };

  const clearHistory = () => {
    setHistory([]);
    clearStoredHistory();
  };

  // 履歴の式を現在の入力行に戻して再利用する。
  // 計算エンジンはトークンを join してから解釈するので、
  // 式全体を1トークンとして戻してもボタン入力と同じ結果になる。
  const reuseHistory = (entry: CalcHistoryEntry) => {
    setIsAlt(true);
    setDisplaytexts(
      displaytexts.map((_items, _i, _array) =>
        _i === _array.length - 1 ? [entry.expression] : _items
      )
    );
    setCalcTexts(
      calcTexts.map((_items, _i, _array) =>
        _i === _array.length - 1 ? [entry.calcExpression] : _items
      )
    );
  };
  const setState = (display: string, calc: string) => {
    setIsAlt(true);
    switch (calc) {
      case "CLR":
        setDisplaytexts([[]])
        setCalcTexts([[]])
        setIsAlt(true);
        setCount((rpnCount) => rpnCount = dispHistory.length - 1);
        break;
      case "ALT":
        if (isAlt === true) setIsAlt(!isAlt);
        break;
      case "BS":
        setDisplaytexts(
          displaytexts.map(
            (_items, i, _array) => (
              i === _array.length - 1
                ? _items.filter((_, j) => (j !== _items.length - 1))
                : _items
            ))
        );
        setCalcTexts(
          displaytexts.map((_items, i, _array) => (
            i === _array.length - 1
              ? _items.filter((_, j) => (j !== _items.length - 1))
              : _items
          ))
        );
        break;
      case "DEL":
        if (displaytexts.length - 1 > 0) {
          setDisplaytexts(
            displaytexts.filter((_, i, _array) => (i !== _array.length - 1))
          );
          setCalcTexts(
            displaytexts.filter((_, i, _array) => (i !== _array.length - 1))
          );
        } else {
          setDisplaytexts([[]]);
          setCalcTexts([[]]);
        }
        break;
      case "Ans":
        if (ans !== undefined) {
          setDisplaytexts(
            displaytexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [..._items, ans] : _items))
          );
          setCalcTexts(
            calcTexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [..._items, ans] : _items))
          );
        }
        break;
      case "↑↑":
        if (count > 0) {
          setDisplaytexts(
            displaytexts.map((_items, _i, _array) => (_i === _array.length - 1 ? dispHistory[count] : _items))
          );
          setCalcTexts(
            displaytexts.map((_items, _i, _array) => (_i === _array.length - 1 ? calcHistory[count] : _items))
          );
          setCount((rpnCount) => rpnCount - 1);
        } else {
          setDisplaytexts(
            displaytexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [] : _items))
          );
          setCalcTexts(
            calcTexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [] : _items))
          );
        }
        break;
      case "=":
        try {
          if (calcTexts[0][0] === "") return setDisplaytexts([...displaytexts, ["=0"], []]);
          const rpn = reversePolishNotaion(calcTexts[calcTexts.length - 1].join(""));
          setDispHistory([...dispHistory, displaytexts[displaytexts.length - 1]]);
          setCalcHistory([...calcHistory, calcTexts[calcTexts.length - 1]]);
          setCount((rpnCount) => rpnCount + 1);
          if (typeof (rpn) === "string") {
            const result = rpnCalculation(rpn);
            if (typeof (result) === "number") {
              setDisplaytexts([...displaytexts, ["=" + result.toString()], []]);
              setCalcTexts([...calcTexts, ["=" + result.toString()], []]);
              setAns(result.toString());
              const entry: CalcHistoryEntry = {
                expression: displaytexts[displaytexts.length - 1].join(""),
                calcExpression: calcTexts[calcTexts.length - 1].join(""),
                result: result.toString(),
                createdAt: Date.now(),
              };
              // 空の式（結果だけの確定）は履歴に残さない
              if (entry.calcExpression !== "") {
                const nextHistory = appendHistory(history, entry);
                setHistory(nextHistory);
                saveHistory(nextHistory);
              }
              return;
            }
          }
          setCalcTexts([...calcTexts, []])
          setDisplaytexts([...displaytexts, [CALCULATION_ERROR_DISPLAY], []]);
        } catch (error) {
          console.error(error);
        }
        break;
      default:
        setDisplaytexts(displaytexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [..._items, display] : _items)));
        setCalcTexts(calcTexts.map((_items, _i, _array) => (_i === _array.length - 1 ? [..._items, calc] : _items)));
        break;
    }
  };
  return { setState, isAlt, displaytexts, history, clearHistory, reuseHistory, toggleHistoryFavorite, shareHistoryEntry }
};

export default useBttonAction;