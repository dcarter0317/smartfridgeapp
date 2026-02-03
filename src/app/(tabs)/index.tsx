import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, Modal, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions, CameraType } from 'expo-camera';
import { Page } from '../../components/common/Page';
import { Text } from '../../components/common/Text';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { theme } from '../../theme';
import { Refrigerator, Camera, X, Check, RotateCcw, ChefHat, Sparkles, Image as LucideImage } from 'lucide-react-native';
import { analyzeFridgeImage, generateRecipesFromIngredients } from '../../services/gemini';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { recipeStore } from '../../store/recipeStore';
import { preferencesStore } from '../../store/preferencesStore';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';

export default function FridgeScreen() {
    const router = useRouter();
    const [permission, requestPermission] = useCameraPermissions();
    const [mediaPermission, requestMediaPermission] = ImagePicker.useMediaLibraryPermissions();
    const [isCameraVisible, setIsCameraVisible] = useState(false);
    const [analyzing, setAnalyzing] = useState(false);
    const [generatingRecipes, setGeneratingRecipes] = useState(false);
    const [scannedIngredients, setScannedIngredients] = useState<any[]>([]);

    // Expiry Date Logic
    const [selectedIngredientIndex, setSelectedIngredientIndex] = useState<number | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);

    const cameraRef = useRef<CameraView>(null);

    const handleDateChange = (event: any, selectedDate?: Date) => {
        console.log("Setting expiry date:", selectedDate); // Debug log to force bundle update
        setShowDatePicker(false);
        if (selectedDate && selectedIngredientIndex !== null) {
            // Safety check: ensure index is valid
            if (selectedIngredientIndex >= 0 && selectedIngredientIndex < scannedIngredients.length) {
                const updatedIngredients = [...scannedIngredients];
                // Properly copy the item before mutating
                updatedIngredients[selectedIngredientIndex] = {
                    ...updatedIngredients[selectedIngredientIndex],
                    expiryDate: selectedDate.toISOString()
                };
                setScannedIngredients(updatedIngredients);
            }
            setSelectedIngredientIndex(null);
        }
    };

    const openDatePicker = (index: number) => {
        setSelectedIngredientIndex(index);
        setShowDatePicker(true);
    };

    const getExpiryColor = (isoDate?: string) => {
        if (!isoDate) return theme.colors.text.muted;
        const days = Math.ceil((new Date(isoDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
        if (days < 0) return theme.colors.error; // Expired
        if (days <= 3) return '#FF9500'; // Warning (Orange)
        return theme.colors.success; // Safe
    };

    const pickImage = async () => {
        if (!mediaPermission) return;

        if (!mediaPermission.granted) {
            const result = await requestMediaPermission();
            if (!result.granted) {
                Alert.alert("Permission Required", "Photo library access is needed to pick an image.");
                return;
            }
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets && result.assets[0].base64) {
            analyzeImage(result.assets[0].base64);
        }
    };

    const startScan = async () => {
        if (!permission) {
            // Camera permissions are still loading
            return;
        }

        if (!permission.granted) {
            const result = await requestPermission();
            if (!result.granted) {
                Alert.alert("Permission Required", "Camera access is needed to scan your fridge.");
                return;
            }
        }
        setIsCameraVisible(true);
    };

    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                const photo = await cameraRef.current.takePictureAsync({
                    base64: true,
                    quality: 0.5,
                });

                if (photo?.base64) {
                    setIsCameraVisible(false);
                    analyzeImage(photo.base64);
                }
            } catch (error) {
                Alert.alert("Error", "Failed to take photo.");
            }
        }
    };

    const analyzeImage = async (base64: string) => {
        setAnalyzing(true);
        try {
            const ingredients = await analyzeFridgeImage(base64);
            setScannedIngredients(prev => [...ingredients, ...prev]);
        } catch (error: any) {
            if (error.message === 'RATE_LIMIT') {
                Alert.alert(
                    "AI Is Busy",
                    "We've hit the speed limit! Please wait about 60 seconds before trying again."
                );
            } else {
                Alert.alert("Analysis Failed", "Could not identify ingredients. Please try again.");
            }
        } finally {
            setAnalyzing(false);
        }
    };

    const handleGenerateRecipes = async () => {
        if (scannedIngredients.length === 0) return;

        setGeneratingRecipes(true);
        try {
            const ingredientNames = scannedIngredients.map(i => i.name);
            const preferences = preferencesStore.getPreferences();
            const recipes = await generateRecipesFromIngredients(ingredientNames, preferences);

            recipeStore.addRecipes(recipes);
            router.push("/(tabs)/recipes");

        } catch (error: any) {
            if (error.message === 'RATE_LIMIT') {
                Alert.alert(
                    "AI Is Busy",
                    "We've hit the speed limit! Please wait about 60 seconds before trying again."
                );
            } else {
                Alert.alert("Error", "Could not generate recipes. Please try again.");
            }
        } finally {
            setGeneratingRecipes(false);
        }
    };

    return (
        <Page>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <Text variant="h1">My Fridge</Text>
                    <Text variant="bodySmall" color="secondary">Scan your fridge to see what's inside</Text>
                </View>

                <Card style={styles.scanCard}>
                    <View style={styles.scanContent}>
                        <Refrigerator color={theme.colors.primary} size={48} />
                        <Text variant="h3" style={{ marginTop: theme.spacing.md }}>Snap Your Fridge</Text>
                        <Text variant="bodySmall" align="center" color="secondary" style={{ marginTop: theme.spacing.sm }}>
                            AI will identify your ingredients instantly
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 12, marginTop: theme.spacing.lg, width: '100%' }}>
                            <Button
                                title="Camera"
                                icon={<Camera color="#FFF" size={20} />}
                                style={{ flex: 1 }}
                                onPress={startScan}
                            />
                            <Button
                                title="Photos"
                                variant="secondary"
                                icon={<LucideImage color="#FFF" size={20} />}
                                style={{ flex: 1 }}
                                onPress={pickImage}
                            />
                        </View>
                    </View>
                </Card>

                {analyzing && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                        <Text variant="body" style={{ marginTop: 12 }}>Analyzing your fridge...</Text>
                    </View>
                )}

                {scannedIngredients.length > 0 && (
                    <View style={styles.section}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <Text variant="h2">Detected Items</Text>
                            <TouchableOpacity onPress={() => setScannedIngredients([])}>
                                <RotateCcw size={20} color={theme.colors.text.secondary} />
                            </TouchableOpacity>
                        </View>

                        {showDatePicker && (
                            <DateTimePicker
                                value={selectedIngredientIndex !== null && scannedIngredients[selectedIngredientIndex]?.expiryDate ? new Date(scannedIngredients[selectedIngredientIndex].expiryDate) : new Date()}
                                mode="date"
                                display="default"
                                onChange={handleDateChange}
                                minimumDate={new Date()}
                            />
                        )}

                        {scannedIngredients.map((item, index) => (
                            <Card key={index} style={styles.ingredientCard}>
                                <View style={styles.ingredientRow}>
                                    <View style={{ flex: 1 }}>
                                        <Text variant="body">{item.name}</Text>
                                        <Text variant="caption" color="secondary">{item.estimatedQuantity} • {item.category}</Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={() => openDatePicker(index)}
                                        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8, backgroundColor: theme.colors.surface, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border }}
                                    >
                                        <Calendar size={14} color={getExpiryColor(item.expiryDate)} />
                                        <Text variant="caption" style={{ color: getExpiryColor(item.expiryDate) }}>
                                            {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'Set Expiry'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </Card>
                        ))}

                        <Button
                            title={generatingRecipes ? "Cooking up ideas..." : "Create Recipes"}
                            variant="primary"
                            icon={<ChefHat color="#FFF" size={20} />}
                            disabled={generatingRecipes}
                            onPress={handleGenerateRecipes}
                            style={{ marginTop: 16 }}
                        />
                    </View>
                )}


            </ScrollView>

            <Modal visible={isCameraVisible} animationType="slide">
                <View style={styles.cameraContainer}>
                    <CameraView
                        style={styles.camera}
                        facing="back"
                        ref={cameraRef}
                    />
                    <View style={styles.cameraControls}>
                        <TouchableOpacity style={styles.closeButton} onPress={() => setIsCameraVisible(false)}>
                            <X color="#FFF" size={32} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                            <View style={styles.captureInner} />
                        </TouchableOpacity>
                        <View style={{ width: 32 }} />
                    </View>
                </View>
            </Modal>
        </Page>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: theme.spacing.lg,
    },
    header: {
        marginBottom: theme.spacing.xl,
    },
    scanCard: {
        marginBottom: theme.spacing.xl,
        padding: theme.spacing.xl,
        alignItems: 'center',
        borderStyle: 'dashed',
        borderColor: theme.colors.primary,
    },
    scanContent: {
        alignItems: 'center',
        width: '100%',
    },
    section: {
        marginTop: theme.spacing.md,
        gap: 12,
    },
    loadingContainer: {
        padding: 20,
        alignItems: 'center',
    },
    ingredientCard: {
        marginBottom: 8,
    },
    ingredientRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cameraContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    camera: {
        flex: 1,
    },
    cameraControls: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        padding: 40,
        paddingBottom: 60,
    },
    closeButton: {
        alignSelf: 'flex-end',
        marginBottom: 20,
    },
    captureButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    captureInner: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFF',
    },
});
