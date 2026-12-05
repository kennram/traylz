import { Stack, ThemeProvider, DarkTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { LocationSimulatorProvider } from '@/src/core/spatial/LocationSimulatorContext';

export default function RootLayout() {
  return (
    <SettingsProvider>
      <LocationSimulatorProvider>
        <ThemeProvider value={DarkTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#0A0A0C' },
              animation: 'fade',
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="category/[slug]"
              options={{
                headerShown: false,
                animation: 'slide_from_right',
              }}
            />
            <Stack.Screen
              name="dossier/[trailId]"
              options={{
                headerShown: false,
                animation: 'slide_from_bottom',
              }}
            />
            <Stack.Screen
              name="ar"
              options={{
                headerShown: false,
                animation: 'fade',
              }}
            />
            <Stack.Screen
              name="settings"
              options={{
                headerShown: true,
                title: 'SETTINGS',
                headerStyle: { backgroundColor: '#0A0A0C' },
                headerTintColor: '#38E8E1',
                headerTitleStyle: {
                  color: '#FFFFFF',
                  fontWeight: '700',
                  fontSize: 14,
                },
              }}
            />
          </Stack>
          <StatusBar style="light" />
        </ThemeProvider>
      </LocationSimulatorProvider>
    </SettingsProvider>
  );
}
