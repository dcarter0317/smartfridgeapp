import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import Animated, { FadeInDown, FadeOut, Layout } from 'react-native-reanimated';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { theme } from '../../theme';
import { Card } from '../../components/common/Card';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react-native';

import { shoppingStore, ShoppingItem } from '../../store/shoppingStore';

export default function ShoppingListScreen() {
    const [items, setItems] = useState<ShoppingItem[]>(shoppingStore.getItems());
    const [inputValue, setInputValue] = useState('');

    useEffect(() => {
        const unsubscribe = shoppingStore.subscribe((updatedItems) => {
            setItems(updatedItems);
        });
        return unsubscribe;
    }, []);

    const addItem = () => {
        if (inputValue.trim()) {
            shoppingStore.addItem(inputValue);
            setInputValue('');
        }
    };

    const toggleItem = (id: string) => {
        shoppingStore.toggleItem(id);
    };

    const deleteItem = (id: string) => {
        shoppingStore.deleteItem(id);
    };

    return (
        <Page>
            <View style={styles.container}>
                <Text variant="h1" style={styles.header}>Shopping List</Text>

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Add an item..."
                        placeholderTextColor={theme.colors.text.muted}
                        value={inputValue}
                        onChangeText={setInputValue}
                    />
                    <TouchableOpacity style={styles.addButton} onPress={addItem}>
                        <Plus color="#000" size={24} />
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={items}
                    renderItem={({ item, index }) => (
                        <Animated.View
                            entering={FadeInDown.delay(index * 50).springify()}
                            exiting={FadeOut}
                            layout={Layout.springify()}
                        >
                            <Card style={[styles.itemCard, item.completed && styles.itemCompleted]}>
                                <TouchableOpacity style={styles.itemContent} onPress={() => toggleItem(item.id)}>
                                    {item.completed ? (
                                        <CheckCircle2 color={theme.colors.primary} size={24} />
                                    ) : (
                                        <Circle color={theme.colors.text.muted} size={24} />
                                    )}
                                    <Text
                                        variant="body"
                                        style={[styles.itemText, item.completed && styles.textCompleted]}
                                    >
                                        {item.name}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => deleteItem(item.id)}>
                                    <Trash2 color={theme.colors.error} size={20} />
                                </TouchableOpacity>
                            </Card>
                        </Animated.View>
                    )}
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
        paddingVertical: theme.spacing.lg,
    },
    inputContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: theme.spacing.xl,
    },
    input: {
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.borderRadius.md,
        paddingHorizontal: 16,
        color: theme.colors.text.primary,
        fontSize: 16,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    addButton: {
        width: 48,
        height: 48,
        backgroundColor: theme.colors.primary,
        borderRadius: theme.borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        paddingBottom: 40,
    },
    itemCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: theme.spacing.md,
        marginBottom: 12,
    },
    itemCompleted: {
        opacity: 0.6,
    },
    itemContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    itemText: {
        flex: 1,
    },
    textCompleted: {
        textDecorationLine: 'line-through',
        color: theme.colors.text.muted,
    },
});
