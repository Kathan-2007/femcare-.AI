/**
 * Integration Examples - FemCare AI Activity Module
 * 
 * This file shows how to integrate real-world services with the Activity section
 */

// ============= ML MODEL INTEGRATION EXAMPLES =============

// 1. TENSORFLOW.JS INTEGRATION (Client-side)
// ================================================
/*
Installation:
npm install @tensorflow/tfjs @tensorflow/tfjs-coco-ssd

Usage in foodAnalysis.ts:

import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow/tfjs-coco-ssd';

export async function detectFoodFromImage(imageData: Blob): Promise<FoodDetectionResult> {
    // Load pre-trained model
    const model = await cocoSsd.load();
    
    // Convert blob to image element
    const img = await createImageFromBlob(imageData);
    
    // Run detection
    const predictions = await model.estimateObjects(img);
    
    // Extract food-related predictions
    const foodPredictions = predictions.filter(p => 
        ['apple', 'banana', 'orange', 'pizza', 'sandwich'].includes(p.class.toLowerCase())
    );
    
    if (foodPredictions.length === 0) {
        return {
            foodName: 'Unknown Food',
            calories: 0,
            confidence: 0,
            portion: 'Unknown',
        };
    }
    
    const top = foodPredictions[0];
    return {
        foodName: top.class,
        calories: estimateFoodCalories(top.class),
        confidence: top.score,
        portion: estimatePortion(top.bbox),
    };
}
*/

// 2. GOOGLE VISION API INTEGRATION
// ==================================
/*
Installation:
npm install @google-cloud/vision

Usage:

const vision = require('@google-cloud/vision');

export async function detectFoodFromImageGoogle(imageData: Blob): Promise<FoodDetectionResult> {
    const client = new vision.ImageAnnotatorClient();
    
    // Convert blob to base64
    const base64Image = await blobToBase64(imageData);
    
    // Call Google Vision API
    const request = {
        image: {
            content: base64Image,
        },
        features: [
            { type: 'LABEL_DETECTION' },
            { type: 'OBJECT_LOCALIZATION' },
        ],
    };
    
    const response = await client.annotateImage(request);
    const labels = response[0].labelAnnotations;
    
    // Extract food-related labels
    const foodLabel = labels.find(l => isFoodLabel(l.description));
    
    if (foodLabel) {
        return {
            foodName: foodLabel.description,
            calories: estimateFoodCalories(foodLabel.description),
            confidence: foodLabel.score,
            portion: 'Estimated',
        };
    }
    
    return {
        foodName: 'Unknown Food',
        calories: 0,
        confidence: 0,
        portion: 'Unknown',
    };
}
*/

// 3. CUSTOM BACKEND ML API
// ==========================
/*
Setup:
1. Train ML model (TensorFlow, PyTorch, etc.)
2. Create REST API endpoint
3. Deploy to cloud (AWS, Google Cloud, Azure)

Usage in Activity.tsx:

const handleFoodDetected = async (imageBlob: Blob) => {
    const formData = new FormData();
    formData.append('image', imageBlob);
    formData.append('userId', currentUser.id);
    
    try {
        const response = await fetch('https://api.femcare.ai/ml/detect-food', {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': `Bearer ${authToken}`,
            }
        });
        
        const result = await response.json();
        const food: FoodDetectionResult = {
            foodName: result.food_name,
            calories: result.calories,
            confidence: result.confidence,
            portion: result.portion,
            nutrients: result.nutrients,
        };
        
        onFoodDetected(food);
    } catch (error) {
        console.error('Food detection failed:', error);
        // Fallback to database lookup
    }
};
*/

// ============= NUTRITION DATABASE API INTEGRATION =============

// 1. USDA NUTRITION DATABASE
// ===========================
/*
Documentation: https://fdc.nal.usda.gov/api-guide.html
API Key: Required (free at https://fdc.nal.usda.gov/api-key)

Usage:

const USDA_API_KEY = 'your_api_key_here';

export async function getUSDANutrition(foodName: string): Promise<FoodDetectionResult | null> {
    try {
        const response = await fetch(
            `https://api.nal.usda.gov/fdc/v1/foods/search?query=${foodName}&api_key=${USDA_API_KEY}`
        );
        
        const data = await response.json();
        if (data.foods.length === 0) return null;
        
        const food = data.foods[0];
        
        // Extract nutrients
        const nutrients = {
            protein: food.foodNutrients.find(n => n.nutrientId === 1003)?.value || 0,
            carbs: food.foodNutrients.find(n => n.nutrientId === 1005)?.value || 0,
            fat: food.foodNutrients.find(n => n.nutrientId === 1004)?.value || 0,
        };
        
        return {
            foodName: food.description,
            calories: food.foodNutrients.find(n => n.nutrientId === 1008)?.value || 0,
            confidence: 1,
            portion: `${food.servingSize} ${food.servingSizeUnit}`,
            nutrients,
        };
    } catch (error) {
        console.error('USDA lookup failed:', error);
        return null;
    }
}
*/

// 2. EDAMAM API
// ==============
/*
Documentation: https://developer.edamam.com/
Requires: App ID and API Key

Usage:

const EDAMAM_APP_ID = 'your_app_id';
const EDAMAM_API_KEY = 'your_api_key';

export async function getEdamamNutrition(foodName: string): Promise<FoodDetectionResult | null> {
    try {
        const response = await fetch(
            `https://api.edamam.com/api/nutrition-data?ingr=${foodName}&app_id=${EDAMAM_APP_ID}&app_key=${EDAMAM_API_KEY}`
        );
        
        const data = await response.json();
        
        return {
            foodName: foodName,
            calories: data.calories,
            confidence: 0.9,
            portion: '1 serving',
            nutrients: {
                protein: data.totalNutrients.PROCNT?.quantity || 0,
                carbs: data.totalNutrients.CHOCDF?.quantity || 0,
                fat: data.totalNutrients.FAT?.quantity || 0,
            },
        };
    } catch (error) {
        console.error('Edamam lookup failed:', error);
        return null;
    }
}
*/

// 3. MYFITNESSPAL API (Partner Integration)
// ==========================================
/*
Documentation: https://www.myfitnesspal.com/api/documentation
Requires: OAuth partnership

This would allow users to:
- Sync their MyFitnessPal data
- Use their existing food database
- Maintain historical data

Implementation would follow OAuth 2.0 flow
*/

// ============= CALENDAR & CYCLE INTEGRATION =============

// SYNC WITH APPLE HEALTH / GOOGLE FIT
// ====================================
/*
For native apps:

// iOS (Swift)
import HealthKit

let healthKitStore = HKHealthStore()

// Read step count
let stepsQuery = HKSampleQuery(
    sampleType: HKQuantityType.quantityType(forIdentifier: .stepCount)!,
    predicate: HKQuery.predicateForSamples(withStart: Date(), end: Date()),
    limit: 1,
    sortDescriptors: nil
) { query, samples, error in
    // Process samples
}

// Android (Kotlin)
val fitnessClient = Fitness.getHistoryClient(context, GoogleSignIn.getLastSignedInAccount(context)!!)

val stepsQuery = DataReadRequest.Builder()
    .aggregate(DataType.TYPE_STEP_COUNT_DELTA, DataType.AGGREGATE_STEP_COUNT_DELTA)
    .bucketByTime(1, TimeUnit.DAYS)
    .build()
*/

// ============= RECOMMENDATIONS ENGINE =============

// PERSONALIZED EXERCISE RECOMMENDATION
// ======================================
/*
Advanced recommendation system:

export interface UserProfile {
    cyclePhase: string;
    energyLevel: number;
    caloriesConsumed: number;
    caloriesBurned: number;
    fitnessLevel: 'beginner' | 'intermediate' | 'advanced';
    injuries: string[];
    preferences: string[];
    medicalConditions: string[];
}

export function generatePersonalizedExercises(profile: UserProfile): Exercise[] {
    const exercises = [];
    
    // Filter by fitness level
    let availableExercises = BASIC_EXERCISES.filter(
        ex => ex.difficulty <= profile.fitnessLevel
    );
    
    // Filter by medical conditions
    availableExercises = availableExercises.filter(
        ex => !ex.contraindications.some(c => profile.medicalConditions.includes(c))
    );
    
    // Adjust intensity by cycle phase
    const intensityMap = {
        menstrual: 0.5,
        follicular_early: 0.7,
        follicular_late: 1.0,
        ovulation: 1.2,
        luteal_early: 0.9,
        luteal_late: 0.6,
    };
    
    const intensity = intensityMap[profile.cyclePhase] || 0.7;
    
    // Adjust based on energy level (1-10)
    const energyFactor = profile.energyLevel / 10;
    
    // Select and adjust exercises
    return availableExercises
        .slice(0, Math.ceil(6 * energyFactor))
        .map(ex => ({
            ...ex,
            duration: Math.round(ex.duration * intensity),
            caloriesBurned: Math.round(ex.caloriesBurned * intensity),
            difficulty: Math.round(ex.difficulty * intensity),
        }));
}
*/

// ============= NOTIFICATION INTEGRATION =============

// SEND REMINDERS
// ==============
/*
export async function sendNutritionReminder(userId: number) {
    const notification = {
        title: '💚 Time to Log Your Meal',
        body: 'Keep track of your nutrition today',
        data: {
            action: 'open_activity',
            tab: 'food',
        },
    };
    
    // Web Push API
    if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        registration.showNotification(notification.title, {
            body: notification.body,
            icon: '/logo-192.png',
            badge: '/badge-72.png',
            tag: 'nutrition-reminder',
            data: notification.data,
        });
    }
    
    // Backend notification
    await fetch('/api/notifications', {
        method: 'POST',
        body: JSON.stringify({
            userId,
            type: 'nutrition_reminder',
            ...notification,
        }),
    });
}

// REMIND FOR CYCLE TRACKING
export async function sendCycleTrackingReminder(userId: number, cyclePhase: string) {
    const messages = {
        menstrual: '🩸 Time to log your period. Are you doing okay?',
        ovulation: '🌟 You might be ovulating. Track your symptoms!',
        follicular: '🌱 Focus on nourishment today!',
        luteal: '🌙 Self-care reminder: How are you feeling?',
    };
    
    // Send notification
    notify(userId, messages[cyclePhase] || 'Time to update your cycle data');
}
*/

// ============= ANALYTICS & REPORTING =============

// TRACK INSIGHTS
// ===============
/*
export interface ActivityInsight {
    title: string;
    content: string;
    type: 'pattern' | 'alert' | 'tip';
    relatedData: Record<string, any>;
}

export function generateActivityInsights(userData: UserData): ActivityInsight[] {
    const insights: ActivityInsight[] = [];
    
    // Insight 1: Eating patterns
    if (userData.averageDailyCalories < 1200) {
        insights.push({
            title: '🍎 Your nutrition intake is low',
            content: 'You may not be eating enough. Consider consulting a nutritionist.',
            type: 'alert',
            relatedData: { avgCalories: userData.averageDailyCalories },
        });
    }
    
    // Insight 2: Cycle correlation
    if (userData.caloriesByPhase) {
        insights.push({
            title: '📊 Your eating patterns correlate with your cycle',
            content: 'You tend to eat more during ovulation. This is normal!',
            type: 'pattern',
            relatedData: userData.caloriesByPhase,
        });
    }
    
    // Insight 3: Exercise recommendation
    if (userData.exerciseFrequency < 3) {
        insights.push({
            title: '💪 Increase your activity for better health',
            content: 'Try to exercise 3-5 times per week for optimal wellness.',
            type: 'tip',
            relatedData: { frequency: userData.exerciseFrequency },
        });
    }
    
    return insights;
}
*/

// ============= ERROR HANDLING & FALLBACKS =============

// GRACEFUL DEGRADATION
// ====================
/*
export async function robustFoodDetection(imageData: Blob): Promise<FoodDetectionResult> {
    try {
        // Try ML model first
        return await detectFoodFromImage(imageData);
    } catch (mlError) {
        console.warn('ML detection failed:', mlError);
        
        try {
            // Fallback to USDA API
            return await getUSDANutrition(promptUserForFoodName());
        } catch (usadaError) {
            console.warn('USDA lookup failed:', usadaError);
            
            // Final fallback: Manual entry
            return {
                foodName: 'Unknown Food',
                calories: 0,
                confidence: 0,
                portion: 'Manual entry required',
            };
        }
    }
}
*/

// ============= TESTING & MOCKING =============

// MOCK DATA FOR TESTING
// ======================
/*
export const MOCK_FOOD_RESULTS = {
    apple: {
        foodName: 'Apple',
        calories: 95,
        confidence: 0.95,
        portion: '1 medium (182g)',
        nutrients: { protein: 0.5, carbs: 25, fat: 0.3 },
    },
    pizza: {
        foodName: 'Pizza',
        calories: 285,
        confidence: 0.92,
        portion: '1 slice',
        nutrients: { protein: 12, carbs: 36, fat: 10 },
    },
    salad: {
        foodName: 'Garden Salad',
        calories: 120,
        confidence: 0.88,
        portion: '2 cups',
        nutrients: { protein: 3, carbs: 8, fat: 5 },
    },
};

export async function mockDetectFood(imageData: Blob): Promise<FoodDetectionResult> {
    // For testing: Return random mock result
    const mockResults = Object.values(MOCK_FOOD_RESULTS);
    return mockResults[Math.floor(Math.random() * mockResults.length)];
}
*/

// ============= DEPLOYMENT CHECKLIST =============

/*
Before deploying with integrations:

☐ API keys are environment variables (never hardcoded)
☐ Rate limiting is implemented
☐ Error handling covers all failure cases
☐ Privacy policy updated for data usage
☐ GDPR compliance verified
☐ Terms of service includes ML usage
☐ User consent for ML processing
☐ Fallback mechanism works without ML
☐ Performance tested with slow connections
☐ Mobile device testing completed
☐ Accessibility testing done
☐ Security audit passed
☐ Load testing completed
☐ Monitoring and logging set up
☐ Documentation updated
*/

console.log('🔗 Integration examples loaded - Ready for real API connections');
