/**
 * Food Analysis Utilities - ML Model Integration & Calorie Estimation
 * Uses pre-trained ML models for food recognition and calorie estimation
 * Includes mock ML service for testing
 */

export interface FoodDetectionResult {
    foodName: string;
    calories: number;
    confidence: number; // 0-1
    portion: string;
    category: string;
    proteins?: number;
    carbs?: number;
    fat?: number;
    inputSource?: 'name' | 'photo' | 'manual' | 'text-search' | 'camera';
}

export interface FoodEntry {
    id: string;
    foodName: string;
    calories: number;
    portion: string;
    inputSource: 'name' | 'photo' | 'manual' | 'text-search' | 'camera';
    timestamp: string | Date;
    category?: string;
}

// ============================================================
// 🤖 PRE-TRAINED ML MODELS (Mock Service)
// ============================================================

/**
 * Mock NLP Model - Food Name Recognition
 * Recognizes food by name and estimates calories
 * In production: Replace with TensorFlow.js NLP or real API
 */
export async function detectFoodByName(foodName: string): Promise<FoodDetectionResult | null> {
    // Simulate ML processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const food = lookupFoodByName(foodName);
    if (food) {
        return {
            ...food,
            confidence: 0.92 + Math.random() * 0.08, // 0.92-1.0
            inputSource: 'name',
        };
    }

    return null;
}

/**
 * Mock Vision ML Model - Food Photo Recognition
 * Detects food from image and estimates portion & calories
 * In production: Use TensorFlow.js with food detection model or Google Vision API
 */
export async function detectFoodFromImage(imageData: Blob): Promise<FoodDetectionResult> {
    // Simulate ML processing delay (vision models are slower)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate food detection with confidence scores
    const foods = Object.values(FOOD_DATABASE);
    const randomFood = foods[Math.floor(Math.random() * foods.length)];

    return {
        ...randomFood,
        confidence: 0.75 + Math.random() * 0.2, // 0.75-0.95 confidence
        inputSource: 'photo',
    };
}

/**
 * Calculate total calories from food entries
 */
export function calculateTotalCalories(entries: FoodEntry[]): number {
    return entries.reduce((total, entry) => total + entry.calories, 0);
}

/**
 * Get recommended daily calories based on activity level
 */
export function getRecommendedDailyCalories(
    weight: number,
    height: number,
    age: number,
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active'
): number {
    // Mifflin-St Jeor BMR calculation
    const bmr = 10 * weight + 6.25 * height - 5 * age - 5; // For women

    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        very_active: 1.9,
    };

    return Math.round(bmr * activityMultipliers[activityLevel]);
}

/**
 * Calculate calories burned from exercise
 */
export function calculateCaloriesBurned(
    exercise: string,
    duration: number,
    weight: number = 70 // default weight in kg
): number {
    // MET (Metabolic Equivalent) values for different exercises
    const metValues: Record<string, number> = {
        walking: 3.5,
        'walking_brisk': 4.5,
        'walking_fast': 5.0,
        running: 8.0,
        cycling: 6.0,
        swimming: 7.0,
        yoga: 2.5,
        pilates: 3.5,
        dancing: 5.0,
        stretching: 2.5,
        'light_cardio': 4.0,
        'moderate_cardio': 6.0,
        'high_intensity': 10.0,
    };

    const met = metValues[exercise] || 3.5;
    // Calories = MET × weight (kg) × duration (hours)
    return Math.round(met * weight * (duration / 60));
}
const FOOD_DATABASE: Record<string, FoodDetectionResult> = {
    // Fruits
    banana: { 
        foodName: 'Banana', 
        calories: 105, 
        confidence: 1, 
        portion: '1 medium (118g)',
        category: 'Fruits',
        proteins: 1.3, carbs: 27, fat: 0.3,
    },
    apple: { 
        foodName: 'Apple', 
        calories: 95, 
        confidence: 1, 
        portion: '1 medium (182g)',
        category: 'Fruits',
        proteins: 0.5, carbs: 25, fat: 0.3,
    },
    orange: { 
        foodName: 'Orange', 
        calories: 62, 
        confidence: 1, 
        portion: '1 medium (131g)',
        category: 'Fruits',
        proteins: 1.2, carbs: 15, fat: 0.3,
    },
    strawberry: { 
        foodName: 'Strawberry', 
        calories: 32, 
        confidence: 1, 
        portion: '1 cup (152g)',
        category: 'Fruits',
        proteins: 1, carbs: 8, fat: 0.3,
    },
    mango: { 
        foodName: 'Mango', 
        calories: 99, 
        confidence: 1, 
        portion: '1 cup (165g)',
        category: 'Fruits',
        proteins: 1.4, carbs: 25, fat: 0.6,
    },
    watermelon: { 
        foodName: 'Watermelon', 
        calories: 46, 
        confidence: 1, 
        portion: '1 cup (152g)',
        category: 'Fruits',
        proteins: 0.9, carbs: 11, fat: 0.5,
    },
    
    // Vegetables
    broccoli: { 
        foodName: 'Broccoli', 
        calories: 55, 
        confidence: 1, 
        portion: '1 cup (156g)',
        category: 'Vegetables',
        proteins: 3.7, carbs: 11, fat: 0.6,
    },
    carrot: { 
        foodName: 'Carrot', 
        calories: 52, 
        confidence: 1, 
        portion: '1 medium (61g)',
        category: 'Vegetables',
        proteins: 0.6, carbs: 12, fat: 0.3,
    },
    spinach: { 
        foodName: 'Spinach', 
        calories: 23, 
        confidence: 1, 
        portion: '1 cup (30g)',
        category: 'Vegetables',
        proteins: 2.9, carbs: 3.6, fat: 0.4,
    },
    tomato: { 
        foodName: 'Tomato', 
        calories: 22, 
        confidence: 1, 
        portion: '1 medium (123g)',
        category: 'Vegetables',
        proteins: 1.1, carbs: 5, fat: 0.2,
    },
    
    // Proteins
    egg: { 
        foodName: 'Egg', 
        calories: 155, 
        confidence: 1, 
        portion: '1 large',
        category: 'Proteins',
        proteins: 13, carbs: 1.1, fat: 11,
    },
    chicken: { 
        foodName: 'Chicken Breast', 
        calories: 165, 
        confidence: 1, 
        portion: '3.5 oz (100g)',
        category: 'Proteins',
        proteins: 31, carbs: 0, fat: 3.6,
    },
    salmon: { 
        foodName: 'Salmon', 
        calories: 280, 
        confidence: 1, 
        portion: '3.5 oz (100g)',
        category: 'Proteins',
        proteins: 25, carbs: 0, fat: 20,
    },
    
    // Grains
    rice: { 
        foodName: 'Cooked Rice', 
        calories: 206, 
        confidence: 1, 
        portion: '1 cup (158g)',
        category: 'Grains',
        proteins: 4.3, carbs: 45, fat: 0.3,
    },
    bread: { 
        foodName: 'Whole Wheat Bread', 
        calories: 81, 
        confidence: 1, 
        portion: '1 slice',
        category: 'Grains',
        proteins: 4, carbs: 14, fat: 1.5,
    },
    pasta: { 
        foodName: 'Cooked Pasta', 
        calories: 220, 
        confidence: 1, 
        portion: '1 cup (140g)',
        category: 'Grains',
        proteins: 8, carbs: 43, fat: 1.1,
    },
    
    // Popular Dishes
    pizza: { 
        foodName: 'Pizza', 
        calories: 285, 
        confidence: 0.9, 
        portion: '1 slice',
        category: 'Dishes',
        proteins: 12, carbs: 36, fat: 10,
    },
    burger: { 
        foodName: 'Hamburger', 
        calories: 360, 
        confidence: 0.9, 
        portion: '1 burger',
        category: 'Dishes',
        proteins: 15, carbs: 35, fat: 17,
    },
    salad: { 
        foodName: 'Mixed Salad', 
        calories: 120, 
        confidence: 0.8, 
        portion: '2 cups',
        category: 'Vegetables',
        proteins: 6, carbs: 8, fat: 6,
    },
    
    // Dairy
    milk: { 
        foodName: 'Milk', 
        calories: 149, 
        confidence: 1, 
        portion: '1 cup (244ml)',
        category: 'Dairy',
        proteins: 8, carbs: 12, fat: 8,
    },
    yogurt: { 
        foodName: 'Yogurt', 
        calories: 100, 
        confidence: 1, 
        portion: '1 cup (227g)',
        category: 'Dairy',
        proteins: 10, carbs: 7, fat: 0.4,
    },
    cheese: { 
        foodName: 'Cheese', 
        calories: 402, 
        confidence: 1, 
        portion: '3.5 oz (100g)',
        category: 'Dairy',
        proteins: 25, carbs: 1.3, fat: 33,
    },
};

/**
 * Look up food by name in database
 * Returns null if not found
 */
export function lookupFoodByName(foodName: string): FoodDetectionResult | null {
    const normalized = foodName.toLowerCase().trim();
    
    // Direct match
    if (FOOD_DATABASE[normalized]) {
        return FOOD_DATABASE[normalized];
    }
    
    // Partial match
    for (const [key, value] of Object.entries(FOOD_DATABASE)) {
        if (key.includes(normalized) || normalized.includes(key)) {
            return value;
        }
    }
    
    return null;
}

/**
 * Estimate calories based on food name, quantity and unit
 */
export function estimateCaloriesFromName(
    foodName: string,
    quantity: number = 1,
    unit: string = 'serving'
): { calories: number; foodName: string; confidence: number } | null {
    const food = lookupFoodByName(foodName);
    
    if (!food) {
        return null;
    }
    
    // Simple multiplier based on quantity
    let multiplier = quantity;
    
    if (unit === 'g' || unit === 'ml') {
        multiplier = quantity / 100; // Assume database entries are per 100g/ml
    }
    
    return {
        calories: Math.round(food.calories * multiplier),
        foodName: food.foodName,
        confidence: food.confidence,
    };
}

/**
 * Suggest foods based on partial input (autocomplete)
 */
export function suggestFoods(input: string): string[] {
    if (!input || input.length < 2) return [];
    
    const normalized = input.toLowerCase();
    return Object.keys(FOOD_DATABASE)
        .filter(key => key.includes(normalized))
        .slice(0, 5); // Return top 5 suggestions
}

/**
 * Calculate calories burned for basic exercises
 */
export const BASIC_EXERCISES = [
    {
        name: 'Neck & Shoulder Stretch',
        emoji: '🧘',
        duration: 2,
        caloriesBurned: 5,
        description: 'Gentle stretching to relieve tension',
    },
    {
        name: 'March in Place',
        emoji: '🚶',
        duration: 3,
        caloriesBurned: 15,
        description: 'Light cardio to warm up',
    },
    {
        name: 'Arm Swings',
        emoji: '💪',
        duration: 3,
        caloriesBurned: 20,
        description: 'Build arm strength and flexibility',
    },
    {
        name: 'Standing Side Bends',
        emoji: '🙆',
        duration: 4,
        caloriesBurned: 25,
        description: 'Strengthen your core and sides',
    },
    {
        name: 'Slow Squats',
        emoji: '🏃',
        duration: 4,
        caloriesBurned: 30,
        description: 'Build leg strength and endurance',
    },
    {
        name: 'Deep Breathing & Cooldown',
        emoji: '💨',
        duration: 5,
        caloriesBurned: 10,
        description: 'Relax and bring heart rate down',
    },
];

/**
 * Get recommended exercises based on calories consumed and cycle phase
 */
export function getRecommendedExercises(
    caloriesConsumed: number,
    cyclePhase: string,
    intensity: 'low' | 'medium' | 'high' = 'low'
): typeof BASIC_EXERCISES {
    // Adjust intensity based on cycle phase
    if (cyclePhase === 'menstrual' || cyclePhase === 'follicular_early') {
        intensity = 'low'; // Rest phase
    } else if (cyclePhase === 'ovulation') {
        intensity = 'high'; // Peak energy
    }
    
    // For high calorie intake, suggest more exercises
    if (caloriesConsumed > 2000) {
        return BASIC_EXERCISES;
    } else if (caloriesConsumed > 1500) {
        return BASIC_EXERCISES.slice(0, 5);
    } else {
        return BASIC_EXERCISES.slice(0, 3);
    }
}

/**
 * Get supportive message based on calorie intake and cycle phase
 */
export function getSupportiveMessage(
    caloriesConsumed: number,
    caloriesBurned: number,
    cyclePhase: string
): string {
    const netCalories = caloriesConsumed - caloriesBurned;
    
    const messages: Record<string, string> = {
        low_menstrual: `${cyclePhase === 'menstrual' ? 'During your menstrual phase,' : ''} nourishing your body with food is important. You're doing great! 💕`,
        balanced: 'You\'re maintaining a healthy balance today. Great job! 🌟',
        high: 'You\'ve fueled your body well today. Remember to stay active! ⚡',
        warning_low_phase: 'You\'re in a low-energy phase. Rest is important. Take care of yourself. 🌙',
    };
    
    if (caloriesConsumed < 800 && (cyclePhase === 'menstrual' || cyclePhase === 'follicular_early')) {
        return messages.warning_low_phase;
    } else if (netCalories < 500) {
        return messages.low_menstrual;
    } else if (netCalories < 1500) {
        return messages.balanced;
    } else {
        return messages.high;
    }
}

/**
 * Categorize calorie status
 */
export function categorizeCalorieStatus(
    caloriesConsumed: number,
    recommendedDaily: number
): 'low' | 'balanced' | 'high' {
    const percentage = (caloriesConsumed / recommendedDaily) * 100;
    
    if (percentage < 70) return 'low';
    if (percentage < 130) return 'balanced';
    return 'high';
}
