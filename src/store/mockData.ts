export interface Ingredient {
    id: string;
    name: string;
    amount: string;
    expiryDate?: string; // ISO Date String
}

export interface Recipe {
    id: string;
    title: string;
    description: string;
    image: string;
    prepTime: string;
    calories: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    ingredients: Ingredient[];
    steps: string[];
    dietaryTags: string[];
}

export const MOCK_RECIPES: Recipe[] = [
    {
        id: '1',
        title: 'Avocado Fresh Toast',
        description: 'A creamy avocado toast topped with cherry tomatoes and a hint of lime.',
        image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=500&auto=format&fit=crop',
        prepTime: '10 min',
        calories: '320',
        difficulty: 'Easy',
        ingredients: [
            { id: 'i1', name: 'Avocado', amount: '1 whole' },
            { id: 'i2', name: 'Sourdough Bread', amount: '2 slices' },
            { id: 'i3', name: 'Cherry Tomatoes', amount: '5 pieces' },
            { id: 'i4', name: 'Lime', amount: '1/2' },
        ],
        steps: [
            'Toast your sourdough bread slices until golden brown.',
            'In a small bowl, mash the avocado with lime juice and a pinch of salt.',
            'Spread the mashed avocado onto the toast.',
            'Slice cherry tomatoes and place them on top.',
            'Garnish with pepper and red chili flakes if desired.',
        ],
        dietaryTags: ['vegetarian', 'keto'],
    },
    {
        id: '2',
        title: 'Spicy Garlic Shrimp',
        description: 'Sautéed shrimp in a rich garlic and chili butter sauce.',
        image: 'https://images.unsplash.com/photo-1559742811-82428b491be0?q=80&w=500&auto=format&fit=crop',
        prepTime: '15 min',
        calories: '450',
        difficulty: 'Medium',
        ingredients: [
            { id: 'i5', name: 'Shrimp', amount: '200g' },
            { id: 'i6', name: 'Garlic', amount: '3 cloves' },
            { id: 'i7', name: 'Olive Oil', amount: '2 tbsp' },
            { id: 'i8', name: 'Red Chili Flakes', amount: '1 tsp' },
        ],
        steps: [
            'Clean and devein the shrimp.',
            'Finely mince the garlic.',
            'Heat olive oil in a pan and add garlic and chili flakes.',
            'Add shrimp and cook until pink and opaque.',
            'Serve with a side of lemon wedges.',
        ],
        dietaryTags: ['keto', 'diabetic'],
    },
];
