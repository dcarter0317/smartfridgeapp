import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Button } from '../../components/common/Button';
import { theme } from '../../theme';
import { recipeStore } from '../../store/recipeStore';
import { X, ChevronLeft, ChevronRight, Volume2, StopCircle } from 'lucide-react-native';
import * as Speech from 'expo-speech';

const { width } = Dimensions.get('window');

export default function CookingModeScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const recipe = recipeStore.getRecipes().find((r: any) => r.id === id);
    const [currentStep, setCurrentStep] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        return () => {
            Speech.stop();
        };
    }, []);

    const speakStep = () => {
        if (isSpeaking) {
            Speech.stop();
            setIsSpeaking(false);
            return;
        }

        if (recipe) {
            setIsSpeaking(true);
            Speech.speak(recipe.steps[currentStep], {
                onDone: () => setIsSpeaking(false),
                onStopped: () => setIsSpeaking(false),
            });
        }
    };

    if (!recipe) return null;

    const progress = (currentStep + 1) / recipe.steps.length;

    return (
        <Page style={styles.page}>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    <Text variant="caption" color="primary">Cooking {recipe.title}</Text>
                    <Text variant="bodySmall" color="secondary">Step {currentStep + 1} of {recipe.steps.length}</Text>
                </View>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <X color={theme.colors.text.primary} size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
            </View>

            <View style={styles.content}>
                <View style={styles.stepCard}>
                    <Text variant="largeStep" align="center" style={styles.stepText}>
                        {recipe.steps[currentStep]}
                    </Text>
                </View>

                <TouchableOpacity style={styles.readAlong} onPress={speakStep}>
                    {isSpeaking ? (
                        <StopCircle color={theme.colors.error || '#FF3B30'} size={32} />
                    ) : (
                        <Volume2 color={theme.colors.primary} size={32} />
                    )}
                    <Text variant="h3" color={isSpeaking ? 'error' : 'primary'}>
                        {isSpeaking ? 'Stop Reading' : 'Read Aloud'}
                    </Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.navButton, currentStep === 0 && { opacity: 0.3 }]}
                    disabled={currentStep === 0}
                    onPress={() => {
                        Speech.stop();
                        setIsSpeaking(false);
                        setCurrentStep(prev => prev - 1);
                    }}
                >
                    <ChevronLeft color={theme.colors.primary} size={40} />
                    <Text color="secondary">Previous</Text>
                </TouchableOpacity>

                {currentStep === recipe.steps.length - 1 ? (
                    <Button
                        title="Finish Cooking"
                        variant="primary"
                        size="lg"
                        onPress={() => router.back()}
                    />
                ) : (
                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={() => {
                            Speech.stop();
                            setIsSpeaking(false);
                            setCurrentStep(prev => prev + 1);
                        }}
                    >
                        <ChevronRight color={theme.colors.primary} size={40} />
                        <Text color="secondary">Next Step</Text>
                    </TouchableOpacity>
                )}
            </View>
        </Page>
    );
}

const styles = StyleSheet.create({
    page: {
        backgroundColor: '#000', // Pitch black for focus mode
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.lg,
    },
    titleContainer: {
        flex: 1,
    },
    closeButton: {
        padding: 8,
    },
    progressContainer: {
        height: 4,
        backgroundColor: theme.colors.border,
        width: '100%',
    },
    progressBar: {
        height: '100%',
        backgroundColor: theme.colors.primary,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.xl,
    },
    stepCard: {
        backgroundColor: theme.colors.surface,
        padding: 32,
        borderRadius: 24,
        minHeight: 300,
        justifyContent: 'center',
    },
    stepText: {
        color: '#FFF',
    },
    readAlong: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        marginTop: 32,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.xl,
        paddingBottom: 40,
    },
    navButton: {
        alignItems: 'center',
        gap: 4,
    },
});
