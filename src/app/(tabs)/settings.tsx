import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Switch } from 'react-native';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Card } from '../../components/common/Card';
import { theme } from '../../theme';
import { preferencesStore, DIETARY_OPTIONS } from '../../store/preferencesStore';

export default function SettingsScreen() {
    const [preferences, setPreferences] = useState<string[]>(preferencesStore.getPreferences());

    useEffect(() => {
        const unsubscribe = preferencesStore.subscribe((updatedPrefs) => {
            setPreferences(updatedPrefs);
        });
        return unsubscribe;
    }, []);

    const togglePreference = (pref: string) => {
        preferencesStore.togglePreference(pref);
    };

    return (
        <Page>
            <View style={styles.container}>
                <Text variant="h1" style={styles.header}>Settings</Text>

                <View style={styles.section}>
                    <Text variant="h2" style={{ marginBottom: theme.spacing.md }}>Dietary Preferences</Text>
                    <Text variant="bodySmall" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
                        Select any dietary restrictions. The AI will strictly follow these when generating recipes.
                    </Text>

                    <Card>
                        {DIETARY_OPTIONS.map((option, index) => (
                            <View key={option} style={[
                                styles.optionRow,
                                index !== DIETARY_OPTIONS.length - 1 && styles.borderBottom
                            ]}>
                                <Text variant="body">{option}</Text>
                                <Switch
                                    value={preferences.includes(option)}
                                    onValueChange={() => togglePreference(option)}
                                    trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                                    thumbColor="#FFF"
                                />
                            </View>
                        ))}
                    </Card>
                </View>

                <View style={styles.section}>
                    <Text variant="caption" color="muted" align="center">
                        Smart Fridge App v1.0
                    </Text>
                </View>
            </View>
        </Page>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: theme.spacing.lg,
    },
    header: {
        paddingVertical: theme.spacing.lg,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    optionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    borderBottom: {
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
});
