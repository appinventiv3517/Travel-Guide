import '@/theme/global.css';

import { Caprasimo_400Regular } from '@expo-google-fonts/caprasimo/400Regular';
import { HankenGrotesk_400Regular } from '@expo-google-fonts/hanken-grotesk/400Regular';
import { HankenGrotesk_500Medium } from '@expo-google-fonts/hanken-grotesk/500Medium';
import { HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk/700Bold';
import { ReenieBeanie_400Regular } from '@expo-google-fonts/reenie-beanie/400Regular';
import { SofiaSansExtraCondensed_600SemiBold } from '@expo-google-fonts/sofia-sans-extra-condensed/600SemiBold';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';

import { ToastProvider } from '@/components/ui/Toast';
import { CollectorProvider } from '@/state/CollectorContext';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Caprasimo_400Regular,
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_700Bold,
    ReenieBeanie_400Regular,
    SofiaSansExtraCondensed_600SemiBold,
  });

  // Bundled fonts arrive in a moment, and waiting avoids the headline reflowing mid-entrance.
  if (!loaded && !error) return null;

  return (
    <CollectorProvider>
      <ToastProvider>
        <Slot />
      </ToastProvider>
    </CollectorProvider>
  );
}
