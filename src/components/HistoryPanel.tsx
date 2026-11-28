import { CalcHistoryEntry } from "../lib/history";

type Props = {
  history: CalcHistoryEntry[];
  onReuse: (entry: CalcHistoryEntry) => void;
  onClear: () => void;
};

/**
 * 計算履歴パネル。
 * 各行をクリックすると、その式を入力欄に戻して再利用できる。
 */
const HistoryPanel = ({ history, onReuse, onClear }: Props) => {
  return (
    <div className="w-full mt-4 p-3 bg-gray-800 rounded-xl" data-testid="history-panel">
      <div className="flex flex-row justify-between items-center mb-2">
        <p className="text-white text-sm font-medium">計算履歴</p>
        <button
          type="button"
          onClick={onClear}
          disabled={history.length === 0}
          className="text-xs text-red-300 border border-red-300 rounded px-2 py-1 disabled:opacity-40"
        >
          全消去
        </button>
      </div>
      {history.length === 0 ? (
        <p className="text-gray-400 text-xs">まだ履歴がありません。計算するとここに残ります。</p>
      ) : (
        <ul className="max-h-40 overflow-auto">
          {history.map((entry, i) => (
            <li key={`${entry.createdAt}-${i}`}>
              <button
                type="button"
                onClick={() => onReuse(entry)}
                title="クリックでこの式を再利用"
                className="w-full text-left py-1 px-2 rounded hover:bg-gray-700"
              >
                <span className="text-gray-200 break-all">{entry.expression}</span>
                <span className="text-lime-300 break-all"> ={entry.result}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-gray-500 text-[11px] mt-2">
        キーボード入力対応：数字・四則演算・括弧、Enter=計算、Backspace=BS、Esc=CLR
      </p>
    </div>
  );
};

export default HistoryPanel;
