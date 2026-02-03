import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { theme } from '../../theme';
import { recipeStore } from '../../store/recipeStore';
import { shoppingStore } from '../../store/shoppingStore';
import { ArrowLeft, Timer, Zap, Flame, Plus, Bookmark, ShoppingBag } from 'lucide-react-native';

export default function RecipeDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    // Look in both lists
    const findRecipe = () =>
        recipeStore.getRecipes().find((r: any) => r.id === id) ||
        recipeStore.getSavedRecipes().find((r: any) => r.id === id);

    const [recipe, setRecipe] = useState(findRecipe());
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        const checkSaved = () => {
            const saved = recipeStore.getSavedRecipes().some(r => r.id === id);
            setIsSaved(saved);
        };

        checkSaved();

        const unsubscribe = recipeStore.subscribeSaved(() => {
            checkSaved();
        });
        return unsubscribe;
    }, [id]);

    const handleSave = () => {
        if (isSaved) {
            Alert.alert("Already Saved", "This recipe is already in your collection.");
            return;
        }
        recipeStore.saveRecipe(id as string);
        Alert.alert("Recipe Saved", "Added to My Recipes tab!");
    };

    if (!recipe) return null;

    return (
        <Page>
            <Stack.Screen options={{ headerShown: false }} />
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.imageContainer}>
                    <Image source={{ uri: recipe.image }} style={styles.image} />
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                    >
                        <ArrowLeft color="#fff" size={24} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSave}
                        disabled={isSaved}
                    >
                        <Bookmark
                            color="#fff"
                            size={24}
                            fill={isSaved ? "#fff" : "transparent"}
                        />
                    </TouchableOpacity>
                </View>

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
                            <View>
                                <Text variant="h2">Ingredients</Text>
                                <Text variant="caption" color="primary">{recipe.ingredients.length} items</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                shoppingStore.addIngredients(recipe.ingredients);
                                Alert.alert("Success", "Ingredients added to shopping list!");
                            }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: theme.colors.surface, padding: 8, borderRadius: 16 }}>
                                    <ShoppingBag size={16} color={theme.colors.primary} />
                                    <Text variant="caption" color="primary">Add All</Text>
                                </View>
                            </TouchableOpacity>
                        </View>

                        {recipe.ingredients.map((ing: any) => (
                            <View key={ing.id} style={styles.ingredientRow}>
                                <View style={styles.ingredientInfo}>
                                    <View style={styles.bullet} />
                                    <Text variant="body">{ing.name}</Text>
                                </View>
                                <View style={styles.ingredientRight}>
                                    <Text variant="bodySmall" color="secondary" style={{ marginRight: 12 }}>{ing.amount}</Text>
                                    <TouchableOpacity style={styles.addButton}>
                                        <Plus size={16} color={theme.colors.primary} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>

                    <Button
                        title="Start Cooking Hands-Free"
                        variant="primary"
                        style={styles.cookButton}
                        onPress={() => router.push({
                            pathname: '/recipe/cook',
                            params: { id: recipe.id }
                        })}
                    />
                </View>
            </ScrollView>
        </Page>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingBottom: 40,
    },
    imageContainer: {
        height: 300,
        width: '100%',
        position: 'relative',
    },
    image: {
        flex: 1,
    },
    backButton: {
        position: 'absolute',
        top: 20,
        left: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    saveButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: theme.spacing.lg,
        marginTop: -20,
        backgroundColor: theme.colors.background,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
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
    ingredientRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    addButton: {
        padding: 4,
        borderRadius: 4,
        backgroundColor: theme.colors.highlight,
    },
    cookButton: {
        marginTop: theme.spacing.md,
    },
});
