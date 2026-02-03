import { Stack } from 'expo-router';
import { useCallback } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// SplashScreen.preventAutoHideAsync(); // Commenting out to debug android hang

export default function RootLayout() {
    // Simplified font loading or asset loading check
    // Since we aren't loading custom fonts yet, we can hide splash screen immediately
    // const onLayoutRootView = useCallback(async () => {
    //    await SplashScreen.hideAsync();
    // }, []);

    // Just render directly to see if app mounts
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: '#0F172A' },
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen
                    name="recipe/[id]"
                    options={{
                        presentation: 'modal',
                        animation: 'slide_from_bottom'
                    }}
                />
                <Stack.Screen
                    name="recipe/cook"
                    options={{
                        presentation: 'fullScreenModal',
                        animation: 'fade'
                    }}
                />
            </Stack>
        </GestureHandlerRootView>
    );
}
