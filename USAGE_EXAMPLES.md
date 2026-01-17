/**
 * USAGE EXAMPLES - FemCare AI Activity & Exercise Tracking
 * 
 * This file demonstrates how to use the new components and utilities
 * in real-world scenarios.
 */

// ============================================================================
// 1. USING THE FOOD SECTION COMPONENT
// ============================================================================

import { FoodSection } from '@/components/FoodSection/FoodSection';
import { FoodEntry } from '@/utils/foodAnalysis';

export function ActivityPage() {
    const [date, setDate] = useState('2024-01-15');
    
    const handleFoodAdded = (food: FoodEntry) => {
        console.log(`Added: ${food.foodName} (${food.calories} cal)`);
        // Update analytics, show success toast, etc.
    };
    
    const handleFoodRemoved = (foodId: string) => {
        console.log(`Removed food: ${foodId}`);
        // Update analytics
    };
    
    return (
        <FoodSection
            date={date}
            onFoodAdded={handleFoodAdded}
            onFoodRemoved={handleFoodRemoved}
        />
    );
}

// ============================================================================
// 2. USING THE ACTIVITY SUMMARY COMPONENT
// ============================================================================

import { ActivitySummary } from '@/components/ActivitySummary/ActivitySummary';

export function Dashboard() {
    const [metrics, setMetrics] = useState({
        caloriesConsumed: 1850,
        caloriesBurned: 450,
        tdee: 2000,
        cyclePhase: 'follicular_late',
    });
    
    return (
        <ActivitySummary
            caloriesConsumed={metrics.caloriesConsumed}
            caloriesBurned={metrics.caloriesBurned}
            tdee={metrics.tdee}
            cyclePhase={metrics.cyclePhase}
        />
    );
}

// ============================================================================
// 3. USING EXERCISE SUGGESTIONS COMPONENT
// ============================================================================

import { ExerciseSuggestions } from '@/components/ExerciseSuggestions/ExerciseSuggestions';

export function RecommendationsView() {
    const userProfile = {
        weight: 65, // kg
        height: 165, // cm
        age: 28,
        caloriesConsumed: 1200,
        caloriesBurned: 200,
        cyclePhase: 'ovulation',
        tdee: 2100,
    };
    
    return (
        <ExerciseSuggestions
            caloriesConsumed={userProfile.caloriesConsumed}
            caloriesBurned={userProfile.caloriesBurned}
            cyclePhase={userProfile.cyclePhase}
            tdee={userProfile.tdee}
            weight={userProfile.weight}
        />
    );
}

// ============================================================================
// 4. DETECTING FOOD BY NAME (ML SERVICE)
// ============================================================================

import { detectFoodByName, lookupFoodByName } from '@/utils/foodAnalysis';

async function searchFood(query: string) {
    try {
        // First try quick database lookup
        const dbResult = lookupFoodByName(query);
        if (dbResult) {
            console.log('Found in database:', dbResult);
            return dbResult;
        }
        
        // If not found, use ML detection (800ms processing)
        console.log('Searching with ML...');
        const mlResult = await detectFoodByName(query);
        
        if (mlResult) {
            console.log(`${mlResult.foodName}: ${mlResult.calories} cal`);
            console.log(`Confidence: ${(mlResult.confidence * 100).toFixed(0)}%`);
            console.log(`Macros: P:${mlResult.proteins}g, C:${mlResult.carbs}g, F:${mlResult.fat}g`);
            return mlResult;
        } else {
            console.log('No food found. Try manual entry.');
            return null;
        }
    } catch (error) {
        console.error('Search failed:', error);
    }
}

// Example usage:
// await searchFood('salmon');
// Output: Salmon: 280 cal, Confidence: 98%, Macros: P:25g, C:0g, F:20g

// ============================================================================
// 5. DETECTING FOOD FROM IMAGE (ML SERVICE)
// ============================================================================

import { detectFoodFromImage } from '@/utils/foodAnalysis';

async function detectFromCamera(imagePath: string) {
    try {
        console.log('Processing image with vision ML (1500ms)...');
        const detected = await detectFoodFromImage('food_in_image');
        
        if (detected) {
            console.log(`Detected: ${detected.foodName}`);
            console.log(`Calories: ${detected.calories}`);
            console.log(`Confidence: ${(detected.confidence * 100).toFixed(0)}%`);
            // Note: Lower confidence (75-95%) vs text search (92-100%)
            return detected;
        }
    } catch (error) {
        console.error('Image detection failed:', error);
    }
}

// ============================================================================
// 6. CALCULATING TOTAL CALORIES
// ============================================================================

import { calculateTotalCalories, FoodEntry } from '@/utils/foodAnalysis';

const dailyFoods: FoodEntry[] = [
    {
        id: '1',
        foodName: 'Oatmeal',
        calories: 150,
        portion: '1 cup',
        inputSource: 'manual',
        timestamp: new Date().toISOString(),
        category: 'Grains',
    },
    {
        id: '2',
        foodName: 'Salmon',
        calories: 280,
        portion: '3.5 oz',
        inputSource: 'text-search',
        timestamp: new Date().toISOString(),
        category: 'Proteins',
    },
    {
        id: '3',
        foodName: 'Apple',
        calories: 95,
        portion: '1 medium',
        inputSource: 'camera',
        timestamp: new Date().toISOString(),
        category: 'Fruits',
    },
];

const total = calculateTotalCalories(dailyFoods);
console.log(`Total daily intake: ${total} calories`); // 525 calories

// ============================================================================
// 7. CALCULATING RECOMMENDED DAILY CALORIES (TDEE)
// ============================================================================

import { getRecommendedDailyCalories } from '@/utils/foodAnalysis';

const userTDEE = getRecommendedDailyCalories(
    weight: 65,              // kg
    height: 165,             // cm
    age: 28,
    activityLevel: 'moderately_active' // 1.55 multiplier
);

console.log(`Recommended daily intake: ${userTDEE} calories`);
// Output: ~2150 calories (using Mifflin-St Jeor formula)

// Alternative activity levels:
// - sedentary: 1.2
// - lightly_active: 1.375
// - moderately_active: 1.55
// - very_active: 1.725
// - extremely_active: 1.9

// ============================================================================
// 8. CALCULATING CALORIES BURNED (MET-BASED)
// ============================================================================

import { calculateCaloriesBurned } from '@/utils/foodAnalysis';

// Example 1: Walking for 30 minutes at 65kg
const walkCalories = calculateCaloriesBurned('walking', 30, 65);
console.log(`30-min walk: ${walkCalories} calories burned`); // ~90 calories

// Example 2: Running for 30 minutes at 65kg
const runCalories = calculateCaloriesBurned('running', 30, 65);
console.log(`30-min run: ${runCalories} calories burned`); // ~200 calories

// Example 3: Yoga for 60 minutes at 65kg
const yogaCalories = calculateCaloriesBurned('yoga', 60, 65);
console.log(`60-min yoga: ${yogaCalories} calories burned`); // ~100 calories

// Supported exercises with MET values:
// - walking: 3.5
// - running: 8.0
// - cycling: 7.5
// - swimming: 8.0
// - yoga: 2.5
// - pilates: 3.5
// - strength_training: 6.0
// - hiit: 10.0
// - cardio: 7.0
// - stretching: 2.3
// - dancing: 7.0
// - rowing: 7.0
// - elliptical: 6.0

// ============================================================================
// 9. GETTING EXERCISE RECOMMENDATIONS (DYNAMIC)
// ============================================================================

// This is handled internally by ExerciseSuggestions component
// But here's how the logic works:

function getExercisesByPhase(cyclePhase: string, caloriesConsumed: number) {
    const isOverEating = caloriesConsumed > 2200; // 10% over TDEE
    
    if (cyclePhase === 'menstrual') {
        return [
            {
                name: 'Gentle Yoga',
                emoji: '🧘‍♀️',
                duration: 15,
                intensity: 'light',
                caloriesBurned: 45,
                description: 'Restorative poses to ease discomfort',
                bestFor: ['Flexibility', 'Relaxation'],
            },
            // ... more exercises
        ];
    } else if (cyclePhase === 'ovulation') {
        const exercises = [
            {
                name: 'HIIT',
                emoji: '⚡',
                duration: 20,
                intensity: 'intense',
                caloriesBurned: 300,
                description: 'High-intensity intervals',
                bestFor: ['Peak fitness', 'Cardio'],
            },
            // ... more exercises
        ];
        
        // If over-eating, add more intense exercises
        if (isOverEating) {
            exercises.push({
                name: 'Brisk Walk',
                emoji: '🚶‍♀️',
                duration: 15,
                intensity: 'moderate',
                caloriesBurned: 90,
                description: 'Quick walk to balance calories',
                bestFor: ['Quick burn', 'Digestion'],
            });
        }
        
        return exercises;
    }
}

// ============================================================================
// 10. COMPLETE WORKFLOW EXAMPLE
// ============================================================================

async function completeWorkflow() {
    console.log('=== FemCare AI Daily Activity Workflow ===\n');
    
    // Step 1: User preferences
    const userProfile = {
        weight: 65,
        height: 165,
        age: 28,
        cyclePhase: 'follicular_late',
        activityLevel: 'moderately_active',
    };
    
    // Step 2: Calculate recommended daily intake
    const tdee = getRecommendedDailyCalories(
        userProfile.weight,
        userProfile.height,
        userProfile.age,
        userProfile.activityLevel
    );
    console.log(`1. Recommended daily intake: ${tdee} calories\n`);
    
    // Step 3: User logs breakfast (via search)
    const breakfast = await detectFoodByName('oatmeal with berries');
    console.log(`2. Breakfast logged: ${breakfast?.foodName} (${breakfast?.calories} cal)\n`);
    
    // Step 4: User logs lunch (via photo)
    const lunch = await detectFoodFromImage('sandwich_photo');
    console.log(`3. Lunch logged: ${lunch?.foodName} (${lunch?.calories} cal)\n`);
    
    // Step 5: User logs snack (manually)
    const snack: FoodEntry = {
        id: Date.now().toString(),
        foodName: 'Protein Bar',
        calories: 200,
        portion: '1 bar',
        inputSource: 'manual',
        timestamp: new Date().toISOString(),
        category: 'Snacks',
    };
    console.log(`4. Snack logged: ${snack.foodName} (${snack.calories} cal)\n`);
    
    // Step 6: Calculate total intake
    const allFoods = [breakfast, lunch, snack].filter(Boolean) as FoodEntry[];
    const totalConsumed = calculateTotalCalories(allFoods);
    console.log(`5. Total consumed: ${totalConsumed} calories\n`);
    
    // Step 7: Log exercise
    const exerciseCalories = calculateCaloriesBurned('running', 30, userProfile.weight);
    console.log(`6. Exercise (30-min run): ${exerciseCalories} calories burned\n`);
    
    // Step 8: Calculate net balance
    const netCalories = totalConsumed - exerciseCalories;
    const balance = tdee - netCalories;
    console.log(`7. Net calories: ${netCalories} (${Math.round((netCalories / tdee) * 100)}% of TDEE)\n`);
    
    // Step 9: Get recommendations
    if (netCalories > tdee) {
        console.log(`8. Recommendation: You're over target by ${netCalories - tdee} cal.\n`);
        console.log(`   Consider a 20-min walk to balance (≈100 cal)\n`);
    } else {
        console.log(`8. Recommendation: You have ${balance} calories remaining.\n`);
        console.log(`   You're on track! Keep going! 🎉\n`);
    }
    
    // Step 10: Cycle-aware tips
    const cyclePhase = userProfile.cyclePhase;
    console.log(`9. Cycle phase: ${cyclePhase.toUpperCase()}\n`);
    console.log(`   💪 You're in your high-energy phase - great time for challenging workouts!\n`);
    console.log(`   💡 Tip: Consume slightly more calories (200-300 extra) during this phase\n`);
}

// Run the workflow
// await completeWorkflow();

// ============================================================================
// 11. ERROR HANDLING EXAMPLES
// ============================================================================

async function robustFoodDetection(query: string) {
    try {
        if (!query || query.length < 2) {
            throw new Error('Please enter at least 2 characters');
        }
        
        const result = await detectFoodByName(query);
        
        if (!result) {
            console.warn('No food found for query:', query);
            // Fallback to manual entry UI
            return null;
        }
        
        // Check confidence level
        if (result.confidence < 0.5) {
            console.warn('Low confidence result - user should verify');
            // Show verification dialog
        }
        
        return result;
        
    } catch (error) {
        console.error('Food detection error:', error);
        // Show user-friendly error message
        return null;
    }
}

// ============================================================================
// 12. RESPONSIVE COMPONENT USAGE
// ============================================================================

// Mobile-friendly usage:
export function MobileActivityView() {
    const [foods, setFoods] = useState<FoodEntry[]>([]);
    
    return (
        <div style={{ width: '100%', maxWidth: '100vw' }}>
            {/* Stack components vertically on mobile */}
            <FoodSection
                date={new Date().toISOString().split('T')[0]}
                onFoodAdded={(food) => setFoods([...foods, food])}
            />
            
            <ActivitySummary
                caloriesConsumed={calculateTotalCalories(foods)}
                caloriesBurned={0}
                tdee={2000}
                cyclePhase="follicular_late"
            />
            
            <ExerciseSuggestions
                caloriesConsumed={calculateTotalCalories(foods)}
                caloriesBurned={0}
                cyclePhase="follicular_late"
                tdee={2000}
            />
        </div>
    );
}

// ============================================================================
// Export examples for testing
// ============================================================================

export {
    searchFood,
    detectFromCamera,
    getExercisesByPhase,
    completeWorkflow,
    robustFoodDetection,
};
