import Disply from '../components/Disply';
import MainButton from '../components/MainButton';
import SubButton from '../components/SubButton';
import { ButtonProps } from '../types/button';
import Header from '../components/Header';
import { useEffect } from 'react';
import calcProperties from '../lib/calcProperties';
import useBttonAction from '../hooks/useBttonAction';
import CustomizedSwitches from '../components/CustomizedSwitches';
import HistoryPanel from '../components/HistoryPanel';
import UnitConverter from '../components/UnitConverter';
import GraphPanel from '../components/GraphPanel';
import { mapKeyboardKey } from '../lib/keyboard';
import { ThemeMode } from '../lib/theme';
import { useTheme } from '@mui/material/styles';

type Props = {
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
};

const HomeScreen = ({ themeMode, onThemeModeChange }: Props) => {
  const theme = useTheme();
  const { mainButtonObj, subButtonObj } = calcProperties();
  const { setState, isAlt, displaytexts, history, clearHistory, reuseHistory } = useBttonAction();

  // 物理キーボードからの入力をボタン操作と同じ setState に流す
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const mapped = mapKeyboardKey(event.key);
      if (!mapped) return;
      event.preventDefault();
      setState(mapped.display, mapped.calc);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div
      className='flex justify-center mt-2 lg:mt-10 lg:mb-10 w-auto h-auto rounded-3xl'
      style={{ backgroundColor: theme.palette.background.default }}
    >
      <div className='flex flex-col justify-center m-5 mt-7 p-5 pt-2 pb-2 w-96 h-auto bg-black rounded-3xl'>
        <CustomizedSwitches mode={themeMode} onModeChange={onThemeModeChange} />
        <Header />
        <div className='flex justify-center'>
          <Disply displayText={displaytexts} />
        </div>
        <div className='flex flex-col'>
          {subButtonObj.map((items, i) => (
            <div key={i} className='flex flex-row justify-between'>
              {items.map((item: ButtonProps, j) => (
                <SubButton
                  key={`${i}-${j}`}
                  isAlt={isAlt}
                  setState={setState}
                  buttonText={item.buttonText}
                  displayText={item.displayText}
                  calcText={item.calcText}
                  fontColor={item.fontColor}
                  bgColor={item.bgColor}
                  altColor={item.altColor}
                />
              ))}
            </div>
          ))}
        </div>
        <div className='flex flex-col'>
          {mainButtonObj.map((items, i) => (
            <div key={i} className='flex flex-row justify-between'>
              {items.map((item: ButtonProps, j) => (
                <MainButton
                  key={`${i}-${j}`}
                  isAlt={isAlt}
                  setState={setState}
                  buttonText={item.buttonText}
                  displayText={item.displayText}
                  calcText={item.calcText}
                  fontSize={item.fontSize}
                />
              ))}
            </div>
          ))}
        </div>
        <HistoryPanel history={history} onReuse={reuseHistory} onClear={clearHistory} />
        <UnitConverter />
        <GraphPanel />
      </div >
    </div >
  )
}

export default HomeScreen