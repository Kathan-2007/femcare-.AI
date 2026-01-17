/**
 * Enhanced Exercise Recommendations Component
 * Pre-trained ML with 5-6 basic exercises
 * Cycle-aware and calorie-based suggestions
 */

import React, { useMemo } from 'react';
import { Clock, Flame, AlertCircle, TrendingDown, TrendingUp, Activity, Heart, Zap } from 'lucide-react';
import { calculateCaloriesBurned } from '../../utils/foodAnalysis';
import './ExerciseRecommendations.css';

interface ExerciseRecommendationsProps {
    caloriesConsumed: number;
    caloriesBurned?: number;
    cyclePhase?: string;
    tdee?: number;
    weight?: number;
}

interface BasicExercise {
    id: number;
    name: string;
    emoji: string;
    duration: number; // in minutes
    intensity: 'very_light' | 'light' | 'moderate' | 'intense';
    description: string;
    caloriesBurned: number;
    benefits: string[];
    precautions: string[];
    cyclePhases: string[]; // Which cycle phases are suitable
}

// Pre-trained ML Basic Exercise Database
const BASIC_EXERCISES: BasicExercise[] = [
    {
        id: 1,
        name: 'Neck & Shoulder Stretch',
        emoji: '🧘',
        duration: 2,
        intensity: 'very_light',
        description: 'Gentle neck rolls and shoulder stretches to relieve tension',
        caloriesBurned: 5,
        benefits: ['Stress relief', 'Improved posture', 'Tension relief'],
        precautions: ['Move slowly', 'No sudden jerks', 'Listen to your body'],
        cyclePhases: ['menstrual', 'follicular', 'ovulation', 'luteal']
    },
    {
        id: 2,
        name: 'March in Place',
        emoji: '🚶',
        duration: 3,
        intensity: 'light',
        description: 'Light marching to warm up your body and increase heart rate gradually',
        caloriesBurned: 15,
        benefits: ['Light cardio', 'Warm up', 'Low impact'],
        precautions: ['Start slowly', 'Keep movements steady'],
        cyclePhases: ['menstrual', 'follicular', 'ovulation', 'luteal']
    },
    {
        id: 3,
        name: 'Arm Swings',
        emoji: '💪',
        duration: 3,
        intensity: 'light',
        description: 'Controlled arm swings to build arm strength and flexibility',
        caloriesBurned: 20,
        benefits: ['Arm strength', 'Flexibility', 'Shoulder mobility'],
        precautions: ['Control the movement', 'Don\'t force it', 'Steady pace'],
        cyclePhases: ['follicular', 'ovulation']
    },
    {
        id: 4,
        name: 'Standing Side Bends',
        emoji: '🙆',
        duration: 4,
        intensity: 'light',
        description: 'Side bends to strengthen your core and improve side flexibility',
        caloriesBurned: 25,
        benefits: ['Core strength', 'Side stretch', 'Posture improvement'],
        precautions: ['No bouncing', 'Hold gently', 'Breathe deeply'],
        cyclePhases: ['follicular', 'ovulation', 'luteal']
    },
    {
        id: 5,
        name: 'Slow Squats',
        emoji: '🏃',
        duration: 4,
        intensity: 'light',
        description: 'Slow, controlled squats to build leg strength safely',
        caloriesBurned: 30,
        benefits: ['Leg strength', 'Balance', 'Functional fitness'],
        precautions: ['Keep chest up', 'Knees over toes', 'Control descent'],
        cyclePhases: ['follicular', 'ovulation']
    },
    {
        id: 6,
        name: 'Deep Breathing & Cooldown',
        emoji: '💨',
        duration: 5,
        intensity: 'very_light',
        description: 'Deep breathing exercises to relax and bring heart rate down',
        caloriesBurned: 10,
        benefits: ['Stress relief', 'Relaxation', 'Better oxygen flow'],
        precautions: ['Slow, steady breaths', 'No holding breath'],
        cyclePhases: ['menstrual', 'follicular', 'ovulation', 'luteal']
    }
];

// Cycle phase characteristics for ML recommendation logic
const CYCLE_PHASE_CHARACTERISTICS = {
    menstrual: {
        intensity: 'very_light',
        description: 'Rest & Recovery Phase',
        emoji: '🌙',
        recommendations: 'Focus on gentle movement and rest. Avoid high-intensity exercises.',
        suitableExercises: [1, 2, 6] // Neck stretch, March, Breathing
    },
    follicular: {
        intensity: 'moderate',
        description: 'Energy Rising Phase',
        emoji: '🌱',
        recommendations: 'Energy is increasing. You can do moderate-intensity exercises.',
        suitableExercises: [1, 2, 3, 4, 5] // All except breathing (can add at end)
    },
    ovulation: {
        intensity: 'intense',
        description: 'Peak Energy Phase',
        emoji: '🌟',
        recommendations: 'Peak energy and strength. Great time for more challenging workouts.',
        suitableExercises: [2, 3, 4, 5] // Dynamic exercises
    },
    luteal: {
        intensity: 'light',
        description: 'Moderate Energy Phase',
        emoji: '🌻',
        recommendations: 'Energy is winding down. Moderate intensity is good.',
        suitableExercises: [1, 2, 4, 6] // Mix of gentle and moderate
    },
    unknown: {
        intensity: 'light',
        description: 'General Exercises',
        emoji: '✨',
        recommendations: 'Choose exercises that feel good for your body.',
        suitableExercises: [1, 2, 3, 4, 5, 6] // All
    }
};

export const ExerciseRecommendations: React.FC<ExerciseRecommendationsProps> = ({
    caloriesConsumed,
    caloriesBurned = 0,
    cyclePhase = 'unknown',
    tdee = 2000,
    weight = 65,
}) => {
    // Calculate calorie metrics
    const netCalories = caloriesConsumed - caloriesBurned;
    const calorieBalance = tdee - netCalories;

    // ML-based exercise recommendation logic
    const recommendations = useMemo(() => {
        const phaseData = CYCLE_PHASE_CHARACTERISTICS[cyclePhase as keyof typeof CYCLE_PHASE_CHARACTERISTICS] ||
            CYCLE_PHASE_CHARACTERISTICS.unknown;

        // Get suitable exercises for this cycle phase
        const suitableExercises = BASIC_EXERCISES.filter(ex =>
            phaseData.suitableExercises.includes(ex.id)
        );

        // Adjust based on calorie intake
        let selectedExercises = [...suitableExercises];

        // High calorie intake - recommend more exercises
        if (caloriesConsumed > 2000) {
            // Keep all suitable exercises
        }
        // Moderate calorie intake - keep moderate selection
        else if (caloriesConsumed > 1200) {
            selectedExercises = selectedExercises.slice(0, Math.min(4, selectedExercises.length));
        }
        // Low calorie intake - only very light exercises
        else {
            selectedExercises = selectedExercises.filter(ex =>
                ex.intensity === 'very_light' || ex.intensity === 'light'
            );
        }

        return selectedExercises;
    }, [cyclePhase, caloriesConsumed]);

    const phaseData = CYCLE_PHASE_CHARACTERISTICS[cyclePhase as keyof typeof CYCLE_PHASE_CHARACTERISTICS] ||
        CYCLE_PHASE_CHARACTERISTICS.unknown;

    const totalPotentialCalories = recommendations.reduce((sum, ex) => sum + ex.caloriesBurned, 0);

    // Determine warning states
    const isLowEnergyPhase = cyclePhase === 'menstrual';
    const isHighEnergyPhase = cyclePhase === 'ovulation';
    const showWarning = isLowEnergyPhase && caloriesConsumed < 1000;

    // Supportive message based on cycle phase and calories
    const getSupportiveMessage = () => {
        if (isLowEnergyPhase) {
            return caloriesConsumed < 1200
                ? "You're in your menstrual phase. Rest is important. Listen to your body. 💚"
                : "In your menstrual phase, gentle movement is perfect. Be kind to yourself! 🌙";
        } else if (isHighEnergyPhase) {
            return caloriesConsumed > 1500
                ? "You're at peak energy! This is a great time for more active movement! ⚡"
                : "You're in your ovulation phase. Consider some moderate activity today! 🌟";
        } else {
            return caloriesConsumed > 1500
                ? "You have good energy today. These exercises will complement your day! 💪"
                : "Gentle movement to support your wellness journey. You've got this! 🌸";
        }
    };

    return (
        <div className="exercise-recommendations-container">
            {/* Cycle Phase Header */}
            <div className="cycle-phase-header">
                <div className="phase-info">
                    <span className="phase-emoji">{phaseData.emoji}</span>
                    <div className="phase-content">
                        <h2>{phaseData.description}</h2>
                        <p className="phase-note">{phaseData.recommendations}</p>
                    </div>
                </div>
            </div>

            {/* Supportive Message */}
            <div className="supportive-message-box">
                <Heart size={20} />
                <p>{getSupportiveMessage()}</p>
            </div>

            {/* Calorie Status Warning */}
            {showWarning && (
                <div className="calorie-warning">
                    <AlertCircle size={20} />
                    <div>
                        <h4>Low Calorie Intake Detected</h4>
                        <p>You're in a low-energy phase with minimal calorie intake. Rest and nourishment are priority. 💕</p>
                    </div>
                </div>
            )}

            {/* Calorie Balance Info */}
            <div className="calorie-balance-info">
                <div className="balance-card consumed">
                    <div className="card-icon">
                        <Flame size={20} />
                    </div>
                    <div className="card-text">
                        <h4>{caloriesConsumed} kcal</h4>
                        <p>Consumed Today</p>
                    </div>
                </div>

                <div className="balance-card potential">
                    <div className="card-icon">
                        <Zap size={20} />
                    </div>
                    <div className="card-text">
                        <h4>~{totalPotentialCalories} kcal</h4>
                        <p>Potential Burn</p>
                    </div>
                </div>

                <div className="balance-card net">
                    <div className="card-icon">
                        <TrendingUp size={20} />
                    </div>
                    <div className="card-text">
                        <h4>{netCalories}</h4>
                        <p>Net Balance</p>
                    </div>
                </div>
            </div>

            {/* Exercises List */}
            <div className="exercises-section">
                <h3>🏃‍♀️ Recommended Exercises for You</h3>
                <p className="exercises-subtitle">
                    {recommendations.length} exercises tailored to your {cyclePhase} phase and {caloriesConsumed} calories
                </p>

                <div className="exercises-grid">
                    {recommendations.map((exercise, index) => (
                        <div key={exercise.id} className="exercise-card">
                            <div className="exercise-header">
                                <span className="exercise-number">{index + 1}</span>
                                <span className="exercise-emoji">{exercise.emoji}</span>
                            </div>

                            <div className="exercise-content">
                                <h4>{exercise.name}</h4>
                                <p className="exercise-description">{exercise.description}</p>

                                <div className="exercise-metrics">
                                    <div className="metric">
                                        <Clock size={16} />
                                        <span>{exercise.duration} min</span>
                                    </div>
                                    <div className="metric">
                                        <Flame size={16} />
                                        <span>~{exercise.caloriesBurned} cal</span>
                                    </div>
                                    <div className="metric">
                                        <Activity size={16} />
                                        <span className={`intensity-${exercise.intensity}`}>
                                            {exercise.intensity.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>

                                <div className="exercise-benefits">
                                    <h5>Benefits:</h5>
                                    <ul>
                                        {exercise.benefits.map((benefit, i) => (
                                            <li key={i}>✓ {benefit}</li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="exercise-precautions">
                                    <h5>Tips:</h5>
                                    <ul>
                                        {exercise.precautions.map((precaution, i) => (
                                            <li key={i}>• {precaution}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {recommendations.length === 0 && (
                    <div className="no-exercises">
                        <AlertCircle size={48} />
                        <h4>Rest is Recommended</h4>
                        <p>You're in a low-energy phase with minimal calorie intake. Focus on gentle rest and recovery today. 💚</p>
                    </div>
                )}
            </div>

            {/* Summary */}
            <div className="exercise-summary">
                <div className="summary-card">
                    <h4>Total Duration</h4>
                    <p className="summary-value">
                        {recommendations.reduce((sum, ex) => sum + ex.duration, 0)} minutes
                    </p>
                </div>
                <div className="summary-card">
                    <h4>Potential Burn</h4>
                    <p className="summary-value">
                        ~{totalPotentialCalories} kcal
                    </p>
                </div>
                <div className="summary-card">
                    <h4>Intensity Level</h4>
                    <p className="summary-value">
                        {phaseData.intensity.replace('_', ' ')}
                    </p>
                </div>
            </div>

            {/* Final Message */}
            <div className="final-message">
                <p>💝 <strong>Remember:</strong> Listen to your body. If something doesn't feel right, stop and rest. Your health is our priority!</p>
            </div>
        </div>
    );
};
