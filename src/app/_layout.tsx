import '@/theme/global.css';

import { LeagueGothic_400Regular } from '@expo-google-fonts/league-gothic/400Regular';
import { SchibstedGrotesk_400Regular } from '@expo-google-fonts/schibsted-grotesk/400Regular';
import { SchibstedGrotesk_500Medium } from '@expo-google-fonts/schibsted-grotesk/500Medium';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';

import { ToastProvider } from '@/components/ui/Toast';
import { CollectorProvider } from '@/state/CollectorContext';

export default function RootLayout() {
  const [loaded, error] = useFonts({ LeagueGothic_400Regular, SchibstedGrotesk_400Regular, SchibstedGrotesk_500Medium });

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
