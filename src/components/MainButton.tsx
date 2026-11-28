import { useTheme } from '@mui/material/styles';
import { ButtonProps } from '../types/button';
import { mainButtonSurfaceClass, mainSubLabelClass } from '../lib/buttonStyle';

const MainButton = ({ setState, isAlt, buttonText, displayText, calcText, fontSize, buttonStyle = 'classic' }: ButtonProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  return (
    <button aria-label={buttonText.mainText} className={`relative flex justify-center items-center w-16 h-12 mt-2 rounded font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 ${mainButtonSurfaceClass(buttonStyle, isDark)}`}
      onClick={() => isAlt
        ? setState &&
        calcText.mainText &&
        displayText.mainText &&
        setState(displayText.mainText, calcText.mainText)
        : setState &&
        calcText.topText &&
        displayText.topText &&
        setState(displayText.topText, calcText.topText)
      }>
      <p className={`absolute top-0 right-1 ${mainSubLabelClass('orange', !!calcText.topText)}`}>{buttonText.topText}</p>
      <div className='flex justify-center items-center'>
        <p className={`text-white ${fontSize ? fontSize : 'text-2xl'} font-medium ${!calcText.mainText && "opacity-25"}`}>{buttonText.mainText}</p>
      </div>
      <p className={`absolute bottom-0 right-1 ${mainSubLabelClass('green', !!calcText.bottomText)}`}>{buttonText.bottomText}</p>
    </ button>
  )
}

export default MainButton;
