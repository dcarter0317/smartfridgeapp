import AsyncStorage from '@react-native-async-storage/async-storage';
import { Recipe, MOCK_RECIPES } from './mockData';

type Listener = (recipes: Recipe[]) => void;
const RECIPES_STORAGE_KEY = '@smartfridge_saved_recipes';

class RecipeStore {
    private recipes: Recipe[] = [];
    private savedRecipes: Recipe[] = [];
    private listeners: Listener[] = [];
    private savedListeners: Listener[] = [];

    constructor() {
        this.loadSavedRecipes();
    }

    private async loadSavedRecipes() {
        try {
            const jsonValue = await AsyncStorage.getItem(RECIPES_STORAGE_KEY);
            if (jsonValue != null) {
                this.savedRecipes = JSON.parse(jsonValue);
                this.notifySavedListeners();
            }
        } catch (e) {
            console.error("Failed to load saved recipes", e);
        }
    }

    private async persistSavedRecipes() {
        try {
            const jsonValue = JSON.stringify(this.savedRecipes);
            await AsyncStorage.setItem(RECIPES_STORAGE_KEY, jsonValue);
        } catch (e) {
            console.error("Failed to save recipes", e);
        }
    }

    getRecipes() {
        return this.recipes;
    }

    getSavedRecipes() {
        return this.savedRecipes;
    }

    setRecipes(newRecipes: Recipe[]) {
        this.recipes = newRecipes;
        this.notifyListeners();
    }

    addRecipes(newRecipes: Recipe[]) {
        // Prepend new recipes
        this.recipes = [...newRecipes, ...this.recipes];
        this.notifyListeners();
    }

    saveRecipe(recipeId: string) {
        const recipeToSave = this.recipes.find(r => r.id === recipeId);
        if (recipeToSave && !this.savedRecipes.find(r => r.id === recipeId)) {
            this.savedRecipes = [recipeToSave, ...this.savedRecipes];
            this.notifySavedListeners();
            this.persistSavedRecipes();
        }
    }

    deleteRecipe(recipeId: string) {
        this.savedRecipes = this.savedRecipes.filter(r => r.id !== recipeId);
        this.notifySavedListeners();
        this.persistSavedRecipes();
    }

    subscribe(listener: Listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    subscribeSaved(listener: Listener) {
        this.savedListeners.push(listener);
        return () => {
            this.savedListeners = this.savedListeners.filter(l => l !== listener);
        };
    }

    private notifyListeners() {
        this.listeners.forEach(l => l(this.recipes));
    }

    private notifySavedListeners() {
        this.savedListeners.forEach(l => l(this.savedRecipes));
    }
}

export const recipeStore = new RecipeStore();
