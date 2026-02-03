import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft } from 'react-native-reanimated';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Card } from '../../components/common/Card';
import { theme } from '../../theme';
import { Recipe } from '../../store/mockData';
import { recipeStore } from '../../store/recipeStore';
import { Timer, Zap, Flame, Trash2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function SavedRecipesScreen() {
    const router = useRouter();
    const [recipes, setRecipes] = useState<Recipe[]>(recipeStore.getSavedRecipes());

    useEffect(() => {
        const unsubscribe = recipeStore.subscribeSaved((updatedRecipes) => {
            setRecipes(updatedRecipes);
        });
        return unsubscribe;
    }, []);

    const handleDelete = (id: string, title: string) => {
        Alert.alert(
            "Delete Recipe",
            `Are you sure you want to remove ${title} from your recipes?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => recipeStore.deleteRecipe(id)
                }
            ]
        );
    };

    const renderRecipeCard = ({ item, index }: { item: Recipe, index: number }) => (
        <Animated.View
            entering={FadeInDown.delay(index * 100).springify()}
            exiting={FadeOutLeft}
        >
            <TouchableOpacity onPress={() => router.push(`/recipe/${item.id}`)} activeOpacity={0.9}>
                <Card padding="none" style={styles.card}>
                    <View style={styles.cardContent}>
                        <View style={styles.cardHeader}>
                            <View style={{ flex: 1 }}>
                                <Text variant="h3">{item.title}</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => handleDelete(item.id, item.title)}
                                style={styles.deleteButton}
                            >
                                <Trash2 size={20} color={theme.colors.error || '#FF3B30'} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.tagRow}>
                            {item.dietaryTags.map((tag: string) => (
                                <View key={tag} style={styles.smallTag}>
                                    <Text variant="caption" style={{ fontSize: 10, color: theme.colors.primary }}>{tag}</Text>
                                </View>
                            ))}
                        </View>

                        <Text variant="bodySmall" color="secondary" numberOfLines={2} style={styles.description}>
                            {item.description}
                        </Text>

                        <View style={styles.infoRow}>
                            <View style={styles.infoItem}>
                                <Timer size={14} color={theme.colors.text.muted} />
                                <Text variant="caption" color="muted" style={styles.infoText}>{item.prepTime}</Text>
                            </View>
                            <View style={styles.infoItem}>
                                <Zap size={14} color={theme.colors.text.muted} />
                                <Text variant="caption" color="muted" style={styles.infoText}>{item.difficulty}</Text>
                            </View>
                        </View>
                    </View>
                </Card>
            </TouchableOpacity>
        </Animated.View>
    );

    return (
        <Page>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text variant="h1">My Recipes</Text>
                </View>

                {recipes.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text variant="body" color="secondary" align="center">
                            No saved recipes yet.
                        </Text>
                        <Text variant="caption" color="muted" align="center" style={{ marginTop: 8 }}>
                            Generate recipes and save them here!
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={recipes}
                        renderItem={renderRecipeCard}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                    />
                )}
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
    list: {
        paddingBottom: theme.spacing.xl,
    },
    card: {
        marginBottom: theme.spacing.md,
        overflow: 'hidden',
    },
    cardContent: {
        padding: theme.spacing.md,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 4,
    },
    deleteButton: {
        padding: 4,
    },
    tagRow: {
        flexDirection: 'row',
        marginBottom: 12,
        flexWrap: 'wrap',
        gap: 6
    },
    smallTag: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: theme.colors.highlight,
    },
    description: {
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    infoText: {
        fontSize: 12,
    },
    emptyState: {
        marginTop: 60,
        alignItems: 'center',
    },
});
