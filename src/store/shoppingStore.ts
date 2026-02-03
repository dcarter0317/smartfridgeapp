import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ShoppingItem {
    id: string;
    name: string;
    completed: boolean;
}

type Listener = (items: ShoppingItem[]) => void;
const SHOPPING_STORAGE_KEY = '@smartfridge_shopping_list';

class ShoppingStore {
    private items: ShoppingItem[] = [];
    private listeners: Listener[] = [];

    constructor() {
        this.loadItems();
    }

    private async loadItems() {
        try {
            const jsonValue = await AsyncStorage.getItem(SHOPPING_STORAGE_KEY);
            if (jsonValue != null) {
                this.items = JSON.parse(jsonValue);
                this.notifyListeners();
            }
        } catch (e) {
            console.error("Failed to load shopping list", e);
        }
    }

    private async persistItems() {
        try {
            const jsonValue = JSON.stringify(this.items);
            await AsyncStorage.setItem(SHOPPING_STORAGE_KEY, jsonValue);
        } catch (e) {
            console.error("Failed to save shopping list", e);
        }
    }

    getItems() {
        return this.items;
    }

    setItems(newItems: ShoppingItem[]) {
        this.items = newItems;
        this.notifyListeners();
        this.persistItems();
    }

    addItem(name: string) {
        const newItem: ShoppingItem = {
            id: Date.now().toString() + Math.random().toString(),
            name: name.trim(),
            completed: false,
        };
        this.items = [newItem, ...this.items];
        this.notifyListeners();
        this.persistItems();
    }

    addIngredients(ingredients: { name: string }[]) {
        const newItems = ingredients.map(ing => ({
            id: Date.now().toString() + Math.random().toString(),
            name: ing.name,
            completed: false,
        }));
        this.items = [...newItems, ...this.items];
        this.notifyListeners();
        this.persistItems();
    }

    toggleItem(id: string) {
        this.items = this.items.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        );
        this.notifyListeners();
        this.persistItems();
    }

    deleteItem(id: string) {
        this.items = this.items.filter(item => item.id !== id);
        this.notifyListeners();
        this.persistItems();
    }

    subscribe(listener: Listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    private notifyListeners() {
        this.listeners.forEach(l => l(this.items));
    }
}

export const shoppingStore = new ShoppingStore();
