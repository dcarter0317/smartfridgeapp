import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Card } from '../../components/common/Card';
import { theme } from '../../theme';
import { Recipe } from '../../store/mockData';
import { recipeStore } from '../../store/recipeStore';
import { Timer, Zap, Flame, Filter } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function RecipesScreen() {
    const router = useRouter();
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const [recipes, setRecipes] = useState<Recipe[]>(recipeStore.getRecipes());

    useEffect(() => {
        const unsubscribe = recipeStore.subscribe((updatedRecipes) => {
            setRecipes(updatedRecipes);
        });
        return unsubscribe;
    }, []);

    const tags = ['all', 'vegetarian', 'keto', 'diabetic', 'low-carb'];

    const filteredRecipes = selectedTag && selectedTag !== 'all'
        ? recipes.filter((r: Recipe) => r.dietaryTags?.includes(selectedTag))
        : recipes;

    const renderRecipeCard = ({ item }: { item: Recipe }) => (
        <TouchableOpacity onPress={() => router.push(`/recipe/${item.id}`)}>
            <Card padding="none" style={styles.card}>
                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <Text variant="h3">{item.title}</Text>
                        <View style={styles.tagRow}>
                            {item.dietaryTags.map((tag: string) => (
                                <View key={tag} style={styles.smallTag}>
                                    <Text variant="caption" style={{ fontSize: 10, color: theme.colors.primary }}>{tag}</Text>
                                </View>
                            ))}
                        </View>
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
                        <View style={styles.infoItem}>
                            <Flame size={14} color={theme.colors.text.muted} />
                            <Text variant="caption" color="muted" style={styles.infoText}>{item.calories} kcal</Text>
                        </View>
                    </View>
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <Page>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text variant="h1">Discover</Text>
                    <TouchableOpacity style={styles.filterButton}>
                        <Filter size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                </View>

                <View style={{ height: 40, marginBottom: theme.spacing.md }}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {tags.map(tag => (
                            <TouchableOpacity
                                key={tag}
                                style={[
                                    styles.tagItem,
                                    selectedTag === tag && styles.tagItemActive
                                ]}
                                onPress={() => setSelectedTag(tag)}
                            >
                                <Text
                                    variant="bodySmall"
                                    style={{
                                        color: selectedTag === tag ? '#000' : theme.colors.text.secondary,
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {tag}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <FlatList
                    data={filteredRecipes}
                    renderItem={renderRecipeCard}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: theme.spacing.lg,
    },
    filterButton: {
        padding: theme.spacing.sm,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.sm,
    },
    tagItem: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        marginRight: 8,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    tagItemActive: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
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
        marginBottom: 8,
    },
    tagRow: {
        flexDirection: 'row',
        marginTop: 4,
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
        textTransform: 'none',
        letterSpacing: 0,
        fontSize: 12,
    },
});
