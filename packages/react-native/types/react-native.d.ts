// Minimal typing for type-checking this package without installing React Native.
declare module 'react-native' {
  export const Linking: {
    canOpenURL(url: string): Promise<boolean>;
    openURL(url: string): Promise<unknown>;
  };
  export const Platform: { OS: 'ios' | 'android' | 'web' | 'windows' | 'macos' };
}
