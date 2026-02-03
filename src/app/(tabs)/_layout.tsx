import { Tabs } from 'expo-router';
import { Refrigerator, Utensils, ShoppingCart, BookHeart, Settings } from 'lucide-react-native';
import { theme } from '../../theme';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.colors.surface,
                    borderTopColor: theme.colors.border,
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                },
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.text.muted,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Fridge',
                    tabBarIcon: ({ color, size }) => <Refrigerator color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="recipes"
                options={{
                    title: 'Discover',
                    tabBarIcon: ({ color, size }) => <Utensils color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="saved"
                options={{
                    title: 'My Recipes',
                    tabBarIcon: ({ color, size }) => <BookHeart color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="shopping-list"
                options={{
                    title: 'Shopping',
                    tabBarIcon: ({ color, size }) => <ShoppingCart color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="settings"
                options={{
                    title: 'Settings',
                    tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
                }}
            />
        </Tabs>
    );
}
