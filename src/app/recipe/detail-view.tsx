import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { theme } from '../../theme';
import { ArrowLeft, Timer, Zap, Flame, Plus } from 'lucide-react-native';

export default function GenericRecipeDetailScreen() {
    const router = useRouter();
    const { recipeData } = useLocalSearchParams();

    if (!recipeData) return null;

    const recipe = JSON.parse(recipeData as string);

    return (
        <Page>
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => router.back()}
                >
                    <ArrowLeft color="#fff" size={24} />
                </TouchableOpacity>
                <Text variant="h2" style={{ marginLeft: 16 }}>Recipe Details</Text>
            </View>
            <ScrollView contentContainerStyle={styles.container}>
                {recipe.image && (
                    <View style={styles.imageContainer}>
                        <Image source={{ uri: recipe.image }} style={styles.image} />
                    </View>
                )}

                <View style={styles.content}>
                    <Text variant="h1">{recipe.title}</Text>

                    <View style={styles.infoRow}>
                        <View style={styles.infoItem}>
                            <Timer size={18} color={theme.colors.primary} />
                            <Text variant="bodySmall">{recipe.prepTime}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <Zap size={18} color={theme.colors.primary} />
                            <Text variant="bodySmall">{recipe.difficulty}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <Flame size={18} color={theme.colors.primary} />
                            <Text variant="bodySmall">{recipe.calories} kcal</Text>
                        </View>
                    </View>

                    <Text variant="body" color="secondary" style={styles.description}>
                        {recipe.description}
                    </Text>

                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text variant="h2">Ingredients</Text>
                            <Text variant="caption" color="primary">{recipe.ingredients.length} items</Text>
                        </View>

                        {recipe.ingredients.map((ing: any, index: number) => (
                            <View key={index} style={styles.ingredientRow}>
                                <View style={styles.ingredientInfo}>
                                    <View style={styles.bullet} />
                                    <Text variant="body">{ing.name}</Text>
                                </View>
                                <Text variant="bodySmall" color="secondary">{ing.amount}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={styles.section}>
                        <Text variant="h2" style={{ marginBottom: 16 }}>Instructions</Text>
                        {recipe.steps.map((step: string, index: number) => (
                            <View key={index} style={styles.stepRow}>
                                <Text variant="h3" color="primary" style={{ width: 24 }}>{index + 1}</Text>
                                <Text variant="body" style={{ flex: 1 }}>{step}</Text>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>
        </Page>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.md,
        zIndex: 10,
    },
    container: {
        paddingBottom: 40,
    },
    imageContainer: {
        height: 250,
        width: '100%',
        marginBottom: -20,
    },
    image: {
        flex: 1,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: theme.spacing.lg,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: theme.spacing.lg,
        paddingHorizontal: theme.spacing.md,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    description: {
        marginBottom: theme.spacing.xl,
    },
    section: {
        marginBottom: theme.spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.md,
    },
    ingredientRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    ingredientInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: theme.colors.primary,
    },
    stepRow: {
        flexDirection: 'row',
        marginBottom: 16,
    }
});
