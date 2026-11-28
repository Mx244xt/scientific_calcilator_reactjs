import { useTheme } from '@mui/material/styles';
import { ButtonProps } from '../types/button';
import { subButtonSurfaceClass, flatAccentClass, subLabelClass } from '../lib/buttonStyle';

const SubButton = ({ setState, isAlt, buttonText, displayText, calcText, bgColor, altColor, fontColor, buttonStyle = 'classic' }: ButtonProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  // ALT ボタンが altColor（橙グラデーション）で表示される条件（従来ロジックと同じ）
  const useAltColor = !isAlt && !!altColor && displayText.mainText === "ALT";
  const surfaceClass = buttonStyle === 'flat'
    ? (bgColor ? (flatAccentClass(displayText.mainText, useAltColor) ?? subButtonSurfaceClass(buttonStyle, isDark)) : subButtonSurfaceClass(buttonStyle, isDark))
    : (!bgColor ? subButtonSurfaceClass(buttonStyle, isDark) : useAltColor ? altColor : bgColor);
  return (
    <div>
      <div className='flex justify-center '>
        <p className={`h-5 text-center ${subLabelClass('orange', !!calcText.topLeftText)}`}>{buttonText.topLeftText}</p>
        <p className={`h-5 ${subLabelClass('green', !!calcText.topRightText)}`} >{buttonText.topRightText}</p>
      </div>
      <button
        aria-label={buttonText.mainText}
        className={`flex justify-center items-center w-16 h-8 ${surfaceClass} rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${!calcText.mainText && "opacity-70"}`}
        onClick={() => isAlt
          ? setState &&
          calcText.mainText &&
          displayText.mainText &&
          setState(displayText.mainText, calcText.mainText)
          : setState &&
          calcText.topLeftText &&
          displayText.topLeftText &&
          setState(displayText.topLeftText, calcText.topLeftText)
        }
      >
        <p className={`${fontColor ? fontColor : 'text-black'} text-xl font-medium ${!calcText.mainText && "opacity-50"}`} >{buttonText.mainText}</p>
      </button>
    </div>
  )
}

export default SubButton;
