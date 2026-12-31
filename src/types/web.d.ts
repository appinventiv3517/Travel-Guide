/// <reference types="expo/types" />
import 'react-native';

// Props React Native Web understands but React Native's own types leave out.
declare module 'react-native' {
  interface ViewProps {
    dataSet?: Record<string, string | undefined>;
    href?: string;
    inert?: boolean;
  }
  interface PressableProps {
    dataSet?: Record<string, string | undefined>;
    href?: string;
  }
  interface TextProps {
    dataSet?: Record<string, string | undefined>;
    href?: string;
  }
  interface PressableStateCallbackType {
    readonly hovered: boolean;
    readonly focused: boolean;
  }
}
