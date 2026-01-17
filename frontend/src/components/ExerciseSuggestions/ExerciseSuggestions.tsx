/**
 * Exercise Suggestions Component - Cycle-aware, dynamic exercise recommendations
 * Provides personalized activity suggestions based on cycle phase and calorie intake
 */

import React, { useMemo } from 'react';
import { Clock, Flame, AlertCircle, TrendingDown, TrendingUp, Activity } from 'lucide-react';
import { calculateCaloriesBurned } from '../../utils/foodAnalysis';
import '../styles/ExerciseSuggestions.css';

interface ExerciseSuggestionsProps {
    caloriesConsumed: number;
    caloriesBurned?: number;
    cyclePhase?: string;
    tdee?: number;
    weight?: number; // User's weight in kg
}

interface ExerciseRecommendation {
    name: string;
    emoji: string;
    duration: number; // in minutes
    intensity: 'light' | 'moderate' | 'intense';
    description: string;
    caloriesBurned: number;
    bestFor: string[];
}

export const ExerciseSuggestions: React.FC<ExerciseSuggestionsProps> = ({
    caloriesConsumed,
    caloriesBurned = 0,
    cyclePhase = 'unknown',
    tdee = 2000,
    weight = 65,
}) => {
    // Calculate calorie balance
    const netCalories = caloriesConsumed - caloriesBurned;
    const calorieBalance = tdee - netCalories;
    
    // Determine if user over-ate
    const isOverEating = netCalories > tdee * 0.2; // More than 20% over TDEE
    const isUnderEating = netCalories < tdee * 0.5; // Less than 50% of TDEE

    // Generate dynamic exercise recommendations
    const recommendations = useMemo(() => {
        return getExerciseRecommendations(cyclePhase, isOverEating, isUnderEating, weight);
    }, [cyclePhase, isOverEating, isUnderEating, weight]);

    // Calculate total calories that could be burned
    const totalCaloriesPotential = recommendations.reduce((sum, ex) => sum + ex.caloriesBurned, 0);

    // Determine warning states
    const isLowEnergyPhase = cyclePhase === 'menstrual' || cyclePhase === 'follicular_early';
    const showWarning = isLowEnergyPhase && caloriesConsumed < 1000;

    // Calculate supportive message
    const supportiveMessage = getSupportiveMessage(
        caloriesConsumed,
        caloriesBurned,
        cyclePhase,
        isOverEating,
        isUnderEating
    );

    return (
        <div className="exercise-suggestions-container">
            {/* Supportive Message */}
            <div className="supportive-message">
                <div className="message-content">
                    <p className="message-text">{supportiveMessage}</p>
                </div>
            </div>

            {/* Calorie Balance Alert */}
            {isOverEating && (
                <div className="balance-alert over-eating">
                    <TrendingUp size={20} />
                    <div>
                        <h4>Above Target</h4>
                        <p>You've consumed {Math.round(netCalories - tdee)} extra calories today. A gentle walk can help balance it out! 🚶‍♀️</p>
                    </div>
                </div>
            )}

            {isUnderEating && (
                <div className="balance-alert under-eating">
                    <TrendingDown size={20} />
                    <div>
                        <h4>Below Target</h4>
                        <p>You still have {Math.round(calorieBalance)} calories left. Nourish your body well! 🍎</p>
                    </div>
                </div>
            )}

            {/* Warning for low-energy phases */}
            {showWarning && (
                <div className="energy-warning">
                    <AlertCircle size={20} />
                    <span>You're in a low-energy phase. Rest and nourishment are important. Listen to your body. 💚</span>
                </div>
            )}

            {/* Recommended Exercises */}
            <div className="exercises-section">
                <div className="exercises-header">
                    <h3>✨ Dynamic Activity Recommendations</h3>
                    <p className="exercises-subtitle">
                        {isOverEating 
                            ? 'Perfect exercises to balance your calorie intake'
                            : 'Gentle movements tailored for your cycle phase'}
                    </p>
                </div>

                <div className="exercises-grid">
                    {recommendations.map((exercise, index) => {
                        const potentialCaloriesBurned = calculateCaloriesBurned(
                            exercise.name.toLowerCase().split(' ')[0] as any,
                            exercise.duration,
                            weight
                        );
                        
                        return (
                            <div key={index} className={`exercise-card intensity-${exercise.intensity} phase-${cyclePhase?.replace('_', '-')}`}>
                                <div className="exercise-number">{index + 1}</div>
                                <div className="exercise-emoji">{exercise.emoji}</div>
                                <h4 className="exercise-name">{exercise.name}</h4>
                                <p className="exercise-description">{exercise.description}</p>

                                <div className="exercise-stats">
                                    <div className="stat">
                                        <Clock size={16} />
                                        <span>{exercise.duration} min</span>
                                    </div>
                                    <div className="stat">
                                        <Flame size={16} />
                                        <span>{exercise.caloriesBurned} cal</span>
                                    </div>
                                </div>

                                <div className="exercise-best-for">
                                    {exercise.bestFor.map((tag, i) => (
                                        <span key={i} className="tag">{tag}</span>
                                    ))}
                                </div>

                                {isLowEnergyPhase && (
                                    <div className="exercise-tip">
                                        💡 Tip: This is optional. Listen to your body.
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Dynamic Summary */}
                <div className="exercise-summary">
                    <div className="summary-item">
                        <span className="summary-label">💪 Total Duration:</span>
                        <span className="summary-value">
                            {recommendations.reduce((sum, ex) => sum + ex.duration, 0)} minutes
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">🔥 Est. Calories Burned:</span>
                        <span className="summary-value">{totalCaloriesPotential} cal</span>
                    </div>
                    <div className={`summary-item ${isOverEating ? 'highlight-positive' : 'highlight-neutral'}`}>
                        <span className="summary-label">⚖️ Net Balance After:</span>
                        <span className="summary-value">
                            {caloriesConsumed - totalCaloriesPotential} cal
                        </span>
                    </div>
                </div>
            </div>

            {/* Cycle-aware tips */}
            <div className="cycle-tips">
                <h4>💚 Cycle-Aware Tips</h4>
                <CycleTips cyclePhase={cyclePhase} />
            </div>
        </div>
    );
};

interface CycleTipsProps {
    cyclePhase: string;
}

const CycleTips: React.FC<CycleTipsProps> = ({ cyclePhase }) => {
    const tips: Record<string, string[]> = {
        menstrual: [
            '🩸 Rest is medicine. Light movement is perfect.',
            '🧘 Yoga and stretching feel amazing now.',
            '💧 Stay hydrated - your body needs it.',
        ],
        follicular_early: [
            '💪 You might notice increased energy!',
            '🏃 Great time for new workouts.',
            '☀️ Go for that morning walk!',
        ],
        follicular_late: [
            '⚡ Energy levels are climbing!',
            '🎯 Perfect time for strength training.',
            '🌟 You\'ve got this energy! Use it.',
        ],
        ovulation: [
            '🚀 Peak energy and strength phase!',
            '💥 Great for HIIT and intense workouts.',
            '🔥 Feel the power - you\'re unstoppable!',
        ],
        luteal_early: [
            '🌙 Still good energy - enjoy it.',
            '🧘 Balance intense exercise with rest.',
            '💆 Listen to what your body needs.',
        ],
        luteal_late: [
            '🌙 Energy dips - embrace rest days.',
            '🧘 Gentle yoga and walks are perfect.',
            '💤 Sleep well - your body needs recovery.',
        ],
    };

    const phaseTips = tips[cyclePhase] || tips.menstrual;

    return (
        <div className="tips-list">
            {phaseTips.map((tip, index) => (
                <div key={index} className="tip-item">
                    {tip}
                </div>
            ))}
        </div>
    );
};

// Helper function to get exercise recommendations based on cycle phase and calorie balance
function getExerciseRecommendations(
    cyclePhase: string,
    isOverEating: boolean,
    isUnderEating: boolean,
    weight: number
): ExerciseRecommendation[] {
    const baseExercises: Record<string, ExerciseRecommendation[]> = {
        menstrual: [
            {
                name: 'Gentle Yoga',
                emoji: '🧘‍♀️',
                duration: 15,
                intensity: 'light',
                description: 'Restorative poses to ease discomfort',
                caloriesBurned: 45,
                bestFor: ['Flexibility', 'Relaxation'],
            },
            {
                name: 'Walking',
                emoji: '🚶‍♀️',
                duration: 20,
                intensity: 'light',
                description: 'Easy-paced walk in fresh air',
                caloriesBurned: 70,
                bestFor: ['Recovery', 'Mental health'],
            },
            {
                name: 'Stretching',
                emoji: '🤸‍♀️',
                duration: 10,
                intensity: 'light',
                description: 'Gentle full-body stretches',
                caloriesBurned: 30,
                bestFor: ['Flexibility', 'Comfort'],
            },
        ],
        follicular_early: [
            {
                name: 'Pilates',
                emoji: '🤸‍♀️',
                duration: 25,
                intensity: 'moderate',
                description: 'Core strengthening with breathing',
                caloriesBurned: 100,
                bestFor: ['Strength', 'Posture'],
            },
            {
                name: 'Brisk Walking',
                emoji: '🚶‍♀️',
                duration: 30,
                intensity: 'moderate',
                description: 'Energizing pace walk',
                caloriesBurned: 120,
                bestFor: ['Energy', 'Cardio'],
            },
        ],
        follicular_late: [
            {
                name: 'Running',
                emoji: '🏃‍♀️',
                duration: 20,
                intensity: 'intense',
                description: 'Light jog or run',
                caloriesBurned: 200,
                bestFor: ['Cardio', 'Energy'],
            },
            {
                name: 'Strength Training',
                emoji: '💪',
                duration: 30,
                intensity: 'intense',
                description: 'Weights or resistance bands',
                caloriesBurned: 240,
                bestFor: ['Strength', 'Tone'],
            },
            {
                name: 'Dance',
                emoji: '💃',
                duration: 25,
                intensity: 'moderate',
                description: 'Fun dance session',
                caloriesBurned: 180,
                bestFor: ['Cardio', 'Joy'],
            },
        ],
        ovulation: [
            {
                name: 'HIIT',
                emoji: '⚡',
                duration: 20,
                intensity: 'intense',
                description: 'High-intensity intervals',
                caloriesBurned: 300,
                bestFor: ['Peak fitness', 'Cardio'],
            },
            {
                name: 'Cycling',
                emoji: '🚴‍♀️',
                duration: 30,
                intensity: 'intense',
                description: 'Outdoor or indoor cycling',
                caloriesBurned: 280,
                bestFor: ['Legs', 'Stamina'],
            },
            {
                name: 'Sports',
                emoji: '🎾',
                duration: 45,
                intensity: 'intense',
                description: 'Tennis, basketball, etc.',
                caloriesBurned: 350,
                bestFor: ['Fun', 'All-body'],
            },
        ],
        luteal_early: [
            {
                name: 'Circuit Training',
                emoji: '💪',
                duration: 30,
                intensity: 'moderate',
                description: 'Mix of cardio and strength',
                caloriesBurned: 220,
                bestFor: ['Balance', 'Tone'],
            },
            {
                name: 'Swimming',
                emoji: '🏊‍♀️',
                duration: 30,
                intensity: 'moderate',
                description: 'Full-body, low-impact',
                caloriesBurned: 250,
                bestFor: ['Strength', 'Cardio'],
            },
        ],
        luteal_late: [
            {
                name: 'Restorative Yoga',
                emoji: '🧘‍♀️',
                duration: 20,
                intensity: 'light',
                description: 'Calming yoga poses',
                caloriesBurned: 60,
                bestFor: ['Calm', 'Sleep'],
            },
            {
                name: 'Tai Chi',
                emoji: '☯️',
                duration: 25,
                intensity: 'light',
                description: 'Slow, flowing movements',
                caloriesBurned: 80,
                bestFor: ['Balance', 'Peace'],
            },
            {
                name: 'Light Walk',
                emoji: '🚶‍♀️',
                duration: 20,
                intensity: 'light',
                description: 'Leisurely stroll',
                caloriesBurned: 70,
                bestFor: ['Rest', 'Nature'],
            },
        ],
    };

    let recommendations = baseExercises[cyclePhase] || baseExercises.follicular_late;

    // If user is over-eating, add more intense exercises
    if (isOverEating) {
        const additionalExercises: ExerciseRecommendation[] = [
            {
                name: 'Brisk Walk',
                emoji: '🚶‍♀️',
                duration: 15,
                intensity: 'moderate',
                description: 'Quick walk to balance calories',
                caloriesBurned: 90,
                bestFor: ['Quick burn', 'Digestion'],
            },
        ];
        recommendations = [...recommendations.slice(0, 2), ...additionalExercises];
    }

    // If under-eating, suggest light activities
    if (isUnderEating) {
        recommendations = recommendations.filter(ex => ex.intensity !== 'intense');
    }

    return recommendations;
}

// Helper function for supportive messages
function getSupportiveMessage(
    caloriesConsumed: number,
    caloriesBurned: number,
    cyclePhase: string,
    isOverEating: boolean,
    isUnderEating: boolean
): string {
    const messages: Record<string, string> = {
        menstrual: 'You\'re in your menstrual phase - rest is important. Be gentle with yourself. 🩸💚',
        follicular_early: 'Early follicular phase - your body is recovering. Light movement feels good now. 🌱',
        follicular_late: 'Late follicular phase - you might feel more energetic! This is a great time to try new workouts. ⚡',
        ovulation: 'Ovulation phase - you\'re at peak energy! This is the time to push yourself. 🚀💪',
        luteal_early: 'Early luteal - you still have good energy. Balance intensity with rest days. 🌙',
        luteal_late: 'Late luteal - embrace rest days and gentle movement. Self-care is key. 💤💆',
    };

    let baseMessage = messages[cyclePhase] || messages.menstrual;

    if (isOverEating) {
        baseMessage += ' ✨ You can offset extra calories with some gentle movement!';
    } else if (isUnderEating) {
        baseMessage += ' 🍎 Remember to nourish your body well today!';
    }

    return baseMessage;
}
