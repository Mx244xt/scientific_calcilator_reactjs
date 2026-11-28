
import { ButtonStyleMode } from "../lib/buttonStyle";

export type ButtonProps = {
  isAlt?: boolean;
  buttonStyle?: ButtonStyleMode;
  setState?: (display: string, calc: string) => void;
  buttonText: {
    mainText: string;
    topText?: string | undefined;
    bottomText?: string | undefined;
    topRightText?: string | undefined;
    topLeftText?: string | undefined;
  }
  displayText: {
    mainText?: string;
    topText?: string | undefined;
    bottomText?: string | undefined;
    topRightText?: string | undefined;
    topLeftText?: string | undefined;
  }
  calcText: {
    mainText?: string;
    topText?: string | undefined;
    bottomText?: string | undefined;
    topRightText?: string | undefined;
    topLeftText?: string | undefined;
  }
  fontSize?: string | undefined;
  bgColor?: string | undefined;
  altColor?: string | undefined;
  fontColor?: string | undefined;
}