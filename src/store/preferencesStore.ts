import AsyncStorage from '@react-native-async-storage/async-storage';

export const DIETARY_OPTIONS = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Keto',
    'Paleo',
    'Dairy-Free',
    'Nut-Free'
];

type Listener = (preferences: string[]) => void;
const PREFS_STORAGE_KEY = '@smartfridge_preferences';

class PreferencesStore {
    private dietaryRestrictions: string[] = [];
    private listeners: Listener[] = [];

    constructor() {
        this.loadPreferences();
    }

    private async loadPreferences() {
        try {
            const jsonValue = await AsyncStorage.getItem(PREFS_STORAGE_KEY);
            if (jsonValue != null) {
                this.dietaryRestrictions = JSON.parse(jsonValue);
                this.notifyListeners();
            }
        } catch (e) {
            console.error("Failed to load preferences", e);
        }
    }

    private async persistPreferences() {
        try {
            const jsonValue = JSON.stringify(this.dietaryRestrictions);
            await AsyncStorage.setItem(PREFS_STORAGE_KEY, jsonValue);
        } catch (e) {
            console.error("Failed to save preferences", e);
        }
    }

    getPreferences() {
        return this.dietaryRestrictions;
    }

    togglePreference(preference: string) {
        if (this.dietaryRestrictions.includes(preference)) {
            this.dietaryRestrictions = this.dietaryRestrictions.filter(p => p !== preference);
        } else {
            this.dietaryRestrictions = [...this.dietaryRestrictions, preference];
        }
        this.notifyListeners();
        this.persistPreferences();
    }

    subscribe(listener: Listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notifyListeners() {
        this.listeners.forEach(l => l(this.dietaryRestrictions));
    }
}

export const preferencesStore = new PreferencesStore();
