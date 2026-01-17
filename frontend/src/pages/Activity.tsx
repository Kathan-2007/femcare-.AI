/**
 * Activity Page - Track food, movement, exercise and get calorie insights
 * Enhanced with camera integration, ML food detection, and cycle-aware exercise suggestions
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { activityApi } from '../services/api';
import { format, startOfToday, subDays } from 'date-fns';
import type {
    FoodEntryCreate,
    MovementEntryCreate,
    ExerciseEntryCreate,
    MealType,
    ActivityLevel,
    ExerciseType,
} from '../types';
import {
    Dumbbell,
    Plus,
    Apple,
    TrendingUp,
    Target,
    Flame,
    Footprints,
    Bike,
    Timer,
    Heart,
    Zap,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Camera,
} from 'lucide-react';
import { CameraModal } from '../components/Camera/CameraModal';
import { ExerciseRecommendations } from '../components/ExerciseRecommendations/ExerciseRecommendations';
import { FoodSection } from '../components/FoodSection/FoodSection';
import { estimateCaloriesFromName, lookupFoodByName, suggestFoods, type FoodDetectionResult } from '../utils/foodAnalysis';
import './Activity.css';

const mealTypes: { value: MealType; label: string; emoji: string }[] = [
    { value: 'breakfast', label: 'Breakfast', emoji: '🌅' },
    { value: 'lunch', label: 'Lunch', emoji: '☀️' },
    { value: 'dinner', label: 'Dinner', emoji: '🌙' },
    { value: 'snack', label: 'Snack', emoji: '🍪' },
    { value: 'beverage', label: 'Beverage', emoji: '🥤' },
];

const activityLevels: { value: ActivityLevel; label: string }[] = [
    { value: 'sedentary', label: 'Sedentary' },
    { value: 'lightly_active', label: 'Lightly Active' },
    { value: 'moderately_active', label: 'Moderately Active' },
    { value: 'very_active', label: 'Very Active' },
    { value: 'extremely_active', label: 'Extremely Active' },
];

const exerciseTypes: { value: string; label: string; emoji: string }[] = [
    { value: 'walking', label: 'Walking', emoji: '🚶' },
    { value: 'running', label: 'Running', emoji: '🏃' },
    { value: 'cycling', label: 'Cycling', emoji: '🚴' },
    { value: 'swimming', label: 'Swimming', emoji: '🏊' },
    { value: 'yoga', label: 'Yoga', emoji: '🧘' },
    { value: 'pilates', label: 'Pilates', emoji: '🤸' },
    { value: 'strength_training', label: 'Strength Training', emoji: '💪' },
    { value: 'hiit', label: 'HIIT', emoji: '⚡' },
    { value: 'cardio', label: 'Cardio', emoji: '❤️' },
    { value: 'stretching', label: 'Stretching', emoji: '🙆' },
    { value: 'other', label: 'Other', emoji: '🏋️' },
];

export default function Activity() {
    const queryClient = useQueryClient();
    const [selectedDate, setSelectedDate] = useState(format(startOfToday(), 'yyyy-MM-dd'));
    const [activeTab, setActiveTab] = useState<'activity' | 'movement' | 'exercise'>('activity');

    // Modals
    const [showFoodModal, setShowFoodModal] = useState(false);
    const [showMovementModal, setShowMovementModal] = useState(false);
    const [showExerciseModal, setShowExerciseModal] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);

    // Local state for tracking added foods and calorie updates
    const [localAddedCalories, setLocalAddedCalories] = useState(0);

    // Food suggestions
    const [foodSuggestions, setFoodSuggestions] = useState<string[]>([]);
    const [showFoodSuggestions, setShowFoodSuggestions] = useState(false);

    // Form states
    const [foodForm, setFoodForm] = useState<FoodEntryCreate>({
        date: selectedDate,
        meal_type: 'breakfast',
        food_name: '',
        quantity: 1,
        unit: 'g',
        calories: undefined,
        notes: '',
    });

    const [movementForm, setMovementForm] = useState<MovementEntryCreate>({
        date: selectedDate,
        steps: 0,
        cycling_distance: 0,
        cycling_duration: 0,
        workout_duration: 0,
        rest_time: 0,
        activity_level: 'moderately_active',
        active_minutes: 0,
        notes: '',
    });

    const [exerciseForm, setExerciseForm] = useState<ExerciseEntryCreate>({
        date: selectedDate,
        exercise_type: 'walking',
        duration: 30,
        intensity: 'moderate',
        notes: '',
    });

    // Queries
    const { data: analysis, isLoading: analysisLoading } = useQuery({
        queryKey: ['activity-analysis', selectedDate],
        queryFn: () => activityApi.getActivityAnalysis(selectedDate),
    });

    const { data: foodEntries = [] } = useQuery({
        queryKey: ['food-entries', selectedDate],
        queryFn: () => activityApi.getFoodEntries(selectedDate, selectedDate),
    });

    const { data: movementEntries = [] } = useQuery({
        queryKey: ['movement-entries', selectedDate],
        queryFn: () => activityApi.getMovementEntries(selectedDate, selectedDate),
    });

    const { data: exerciseEntries = [] } = useQuery({
        queryKey: ['exercise-entries', selectedDate],
        queryFn: () => activityApi.getExerciseEntries(selectedDate, selectedDate),
    });

    // Mutations
    const logFoodMutation = useMutation({
        mutationFn: activityApi.logFood,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['food-entries'] });
            queryClient.invalidateQueries({ queryKey: ['activity-analysis'] });
            setShowFoodModal(false);
            resetFoodForm();
        },
    });

    const logMovementMutation = useMutation({
        mutationFn: activityApi.logMovement,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['movement-entries'] });
            queryClient.invalidateQueries({ queryKey: ['activity-analysis'] });
            setShowMovementModal(false);
            resetMovementForm();
        },
    });

    const logExerciseMutation = useMutation({
        mutationFn: activityApi.logExercise,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['exercise-entries'] });
            queryClient.invalidateQueries({ queryKey: ['activity-analysis'] });
            setShowExerciseModal(false);
            resetExerciseForm();
        },
    });

    const resetFoodForm = () => {
        setFoodForm({
            date: selectedDate,
            meal_type: 'breakfast',
            food_name: '',
            quantity: 1,
            unit: 'g',
            calories: undefined,
            notes: '',
        });
    };

    const resetMovementForm = () => {
        setMovementForm({
            date: selectedDate,
            steps: 0,
            cycling_distance: 0,
            cycling_duration: 0,
            workout_duration: 0,
            rest_time: 0,
            activity_level: 'moderately_active',
            active_minutes: 0,
            notes: '',
        });
    };

    const resetExerciseForm = () => {
        setExerciseForm({
            date: selectedDate,
            exercise_type: 'walking',
            duration: 30,
            intensity: 'moderate',
            notes: '',
        });
    };

    const handleDateChange = (direction: 'prev' | 'next') => {
        const current = new Date(selectedDate);
        const newDate = direction === 'prev' ? subDays(current, 1) : subDays(current, -1);
        setSelectedDate(format(newDate, 'yyyy-MM-dd'));
    };

    const submitFood = () => {
        if (!foodForm.food_name.trim()) return;
        logFoodMutation.mutate(foodForm);
    };

    const handleFoodNameChange = (value: string) => {
        setFoodForm({...foodForm, food_name: value});
        
        // Show suggestions
        if (value.length >= 2) {
            const suggestions = suggestFoods(value);
            setFoodSuggestions(suggestions);
            setShowFoodSuggestions(suggestions.length > 0);
        } else {
            setShowFoodSuggestions(false);
        }
    };

    const selectFoodSuggestion = (foodName: string) => {
        setFoodForm({...foodForm, food_name: foodName});
        setShowFoodSuggestions(false);

        // Auto-estimate calories
        const estimation = estimateCaloriesFromName(foodName, foodForm.quantity, foodForm.unit);
        if (estimation) {
            setFoodForm(prev => ({
                ...prev,
                food_name: foodName,
                calories: estimation.calories,
            }));
        }
    };

    const handleFoodDetected = (food: FoodDetectionResult) => {
        setFoodForm({
            ...foodForm,
            food_name: food.foodName,
            calories: food.calories,
        });
        setShowCameraModal(false);
    };

    const submitMovement = () => {
        logMovementMutation.mutate(movementForm);
    };

    const submitExercise = () => {
        logExerciseMutation.mutate(exerciseForm);
    };

    return (
        <div className="activity-page">
            <div className="activity-header">
                <div className="header-content">
                    <h1>
                        <Dumbbell size={24} />
                        Activity Tracker
                    </h1>
                    <p>Track your nutrition, movement, and exercise for better health insights</p>
                </div>

                <div className="date-navigation">
                    <button
                        onClick={() => handleDateChange('prev')}
                        className="nav-button"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <div className="current-date">
                        <Calendar size={16} />
                        {format(new Date(selectedDate), 'EEEE, MMMM d, yyyy')}
                    </div>
                    <button
                        onClick={() => handleDateChange('next')}
                        className="nav-button"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="activity-tabs">
                <button
                    className={`tab-button ${activeTab === 'activity' ? 'active' : ''}`}
                    onClick={() => setActiveTab('activity')}
                >
                    <Zap size={16} />
                    Activity
                </button>
                <button
                    className={`tab-button ${activeTab === 'movement' ? 'active' : ''}`}
                    onClick={() => setActiveTab('movement')}
                >
                    <Footprints size={16} />
                    Movement
                </button>
                <button
                    className={`tab-button ${activeTab === 'exercise' ? 'active' : ''}`}
                    onClick={() => setActiveTab('exercise')}
                >
                    <Dumbbell size={16} />
                    Exercise
                </button>
            </div>

            {/* Activity Tab - Combined Food & Exercise */}
            {activeTab === 'activity' && (
                <div className="activity-section">
                    <div className="section-header">
                        <h2>🌸 Today's Activity & Exercise</h2>
                        <p className="section-subtitle">Track your food intake and get personalized exercise suggestions</p>
                    </div>

                    {/* Food Input Section */}
                    <div className="food-input-section">
                        <FoodSection
                            date={selectedDate}
                            onFoodAdded={(food, totalCalories) => {
                                // Update local calorie tracking
                                if (totalCalories !== undefined) {
                                    setLocalAddedCalories(totalCalories);
                                }
                                // Refresh the analysis when food is added
                                queryClient.invalidateQueries({ queryKey: ['activity-analysis', selectedDate] });
                            }}
                            onFoodRemoved={(foodId, totalCalories) => {
                                // Update local calorie tracking when food is removed
                                if (totalCalories !== undefined) {
                                    setLocalAddedCalories(totalCalories);
                                }
                                // Refresh the analysis when food is removed
                                queryClient.invalidateQueries({ queryKey: ['activity-analysis', selectedDate] });
                            }}
                        />
                    </div>

                    {/* Calorie Summary & Exercise Suggestions */}
                    {analysisLoading ? (
                        <div className="loading">Loading your personalized activity plan...</div>
                    ) : analysis ? (
                        <div className="activity-analysis">
                            {/* Calorie Overview Cards */}
                            <div className="calorie-overview-cards">
                                <div className="overview-card consumed">
                                    <div className="card-icon">
                                        <Apple size={24} />
                                    </div>
                                    <div className="card-content">
                                        <h3>{analysis.calories_consumed + localAddedCalories}</h3>
                                        <p>Calories Consumed</p>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${Math.min(((analysis.calories_consumed + localAddedCalories) / (analysis.target_calories || 2000)) * 100, 100)}%`
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="overview-card burned">
                                    <div className="card-icon">
                                        <Flame size={24} />
                                    </div>
                                    <div className="card-content">
                                        <h3>{analysis.calories_burned}</h3>
                                        <p>Calories Burned</p>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill burned"
                                                style={{
                                                    width: `${Math.min((analysis.calories_burned / (analysis.calories_consumed + localAddedCalories || 1)) * 100, 100)}%`
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>

                                <div className="overview-card balance">
                                    <div className="card-icon">
                                        <Target size={24} />
                                    </div>
                                    <div className="card-content">
                                        <h3 className={((analysis.calories_consumed + localAddedCalories) - analysis.calories_burned) >= 0 ? 'positive' : 'negative'}>
                                            {((analysis.calories_consumed + localAddedCalories) - analysis.calories_burned) > 0 ? '+' : ''}{(analysis.calories_consumed + localAddedCalories) - analysis.calories_burned}
                                        </h3>
                                        <p>Net Calories</p>
                                        <span className={`balance-badge ${analysis.calorie_balance}`}>
                                            {analysis.calorie_balance}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Exercise Recommendations */}
                            <ExerciseRecommendations
                                caloriesConsumed={analysis.calories_consumed + localAddedCalories}
                                caloriesBurned={analysis.calories_burned}
                                cyclePhase={analysis.cycle_phase || 'unknown'}
                                tdee={analysis.target_calories || 2000}
                                weight={65}
                            />
                        </div>
                    ) : (
                        <div className="activity-empty-state">
                            <Zap size={48} />
                            <h3>Ready to track your activity?</h3>
                            <p>Add some food above to get personalized exercise suggestions and calorie insights!</p>
                        </div>
                    )}
                </div>
            )}

            {/* Movement Tab */}
            {activeTab === 'movement' && (
                <div className="movement-section">
                    <div className="section-header">
                        <h2>🚶 Movement & Activity</h2>
                        <button
                            onClick={() => setShowMovementModal(true)}
                            className="add-button"
                        >
                            <Plus size={16} />
                            Log Movement
                        </button>
                    </div>

                    <div className="entries-list">
                        {movementEntries.length === 0 ? (
                            <div className="empty-state">
                                <Footprints size={48} />
                                <h3>No movement entries for this date</h3>
                                <p>Track your steps, cycling, and daily activity</p>
                            </div>
                        ) : (
                            movementEntries.map((entry) => (
                                <div key={entry.id} className="entry-card">
                                    <div className="entry-header">
                                        <span className="activity-level">{entry.activity_level}</span>
                                        <span className="steps">{entry.steps} steps</span>
                                    </div>
                                    <div className="entry-details">
                                        {entry.cycling_distance > 0 && <span>{entry.cycling_distance} km cycling</span>}
                                        {entry.active_minutes > 0 && <span>{entry.active_minutes} min active</span>}
                                        {entry.calories_burned && <span>{entry.calories_burned} cal burned</span>}
                                    </div>
                                    {entry.notes && <p className="entry-notes">{entry.notes}</p>}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Exercise Tab */}
            {activeTab === 'exercise' && (
                <div className="exercise-section">
                    <div className="section-header">
                        <h2>💪 Exercise Sessions</h2>
                        <button
                            onClick={() => setShowExerciseModal(true)}
                            className="add-button"
                        >
                            <Plus size={16} />
                            Log Exercise
                        </button>
                    </div>

                    <div className="entries-list">
                        {exerciseEntries.length === 0 ? (
                            <div className="empty-state">
                                <Dumbbell size={48} />
                                <h3>No exercise entries for this date</h3>
                                <p>Log your workouts to track progress and calories burned</p>
                            </div>
                        ) : (
                            exerciseEntries.map((entry) => (
                                <div key={entry.id} className="entry-card">
                                    <div className="entry-header">
                                        <span className="exercise-type">{entry.exercise_type}</span>
                                        <span className="duration">{entry.duration} min</span>
                                    </div>
                                    <div className="entry-details">
                                        <span>Intensity: {entry.intensity}</span>
                                        {entry.calories_burned && <span>{entry.calories_burned} cal burned</span>}
                                        {entry.distance && <span>{entry.distance} km</span>}
                                    </div>
                                    {entry.notes && <p className="entry-notes">{entry.notes}</p>}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Food Modal */}
            {showFoodModal && (
                <div className="modal-overlay" onClick={() => setShowFoodModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>🍎 Log Food Entry</h3>
                        <form onSubmit={(e) => { e.preventDefault(); submitFood(); }}>
                            <div className="form-group">
                                <label>Meal Type</label>
                                <select
                                    value={foodForm.meal_type}
                                    onChange={(e) => setFoodForm({...foodForm, meal_type: e.target.value as MealType})}
                                >
                                    {mealTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.emoji} {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Food Name</label>
                                <div className="food-input-wrapper">
                                    <input
                                        type="text"
                                        value={foodForm.food_name}
                                        onChange={(e) => handleFoodNameChange(e.target.value)}
                                        placeholder="e.g., Apple, Chicken Breast, Pizza"
                                        required
                                    />
                                    {showFoodSuggestions && (
                                        <div className="suggestions-dropdown">
                                            {foodSuggestions.map((suggestion) => (
                                                <button
                                                    key={suggestion}
                                                    type="button"
                                                    className="suggestion-item"
                                                    onClick={() => selectFoodSuggestion(suggestion)}
                                                >
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Quantity</label>
                                    <input
                                        type="number"
                                        value={foodForm.quantity}
                                        onChange={(e) => setFoodForm({...foodForm, quantity: parseFloat(e.target.value)})}
                                        min="0"
                                        step="0.1"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Unit</label>
                                    <input
                                        type="text"
                                        value={foodForm.unit}
                                        onChange={(e) => setFoodForm({...foodForm, unit: e.target.value})}
                                        placeholder="g, ml, cup"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Calories (optional)</label>
                                <input
                                    type="number"
                                    value={foodForm.calories || ''}
                                    onChange={(e) => setFoodForm({...foodForm, calories: e.target.value ? parseInt(e.target.value) : undefined})}
                                    placeholder="Estimated calories"
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    value={foodForm.notes}
                                    onChange={(e) => setFoodForm({...foodForm, notes: e.target.value})}
                                    placeholder="Any additional notes..."
                                />
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="camera-button"
                                    onClick={() => {
                                        setShowFoodModal(false);
                                        setShowCameraModal(true);
                                    }}
                                >
                                    <Camera size={16} /> Use Camera
                                </button>
                                <button type="button" onClick={() => setShowFoodModal(false)}>Cancel</button>
                                <button type="submit" disabled={logFoodMutation.isPending}>
                                    {logFoodMutation.isPending ? 'Logging...' : 'Log Food'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Movement Modal */}
            {showMovementModal && (
                <div className="modal-overlay" onClick={() => setShowMovementModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Log Movement Entry</h3>
                        <form onSubmit={(e) => { e.preventDefault(); submitMovement(); }}>
                            <div className="form-group">
                                <label>Steps</label>
                                <input
                                    type="number"
                                    value={movementForm.steps}
                                    onChange={(e) => setMovementForm({...movementForm, steps: parseInt(e.target.value)})}
                                    min="0"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Cycling Distance (km)</label>
                                    <input
                                        type="number"
                                        value={movementForm.cycling_distance}
                                        onChange={(e) => setMovementForm({...movementForm, cycling_distance: parseFloat(e.target.value)})}
                                        min="0"
                                        step="0.1"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Cycling Duration (min)</label>
                                    <input
                                        type="number"
                                        value={movementForm.cycling_duration}
                                        onChange={(e) => setMovementForm({...movementForm, cycling_duration: parseFloat(e.target.value)})}
                                        min="0"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Activity Level</label>
                                <select
                                    value={movementForm.activity_level}
                                    onChange={(e) => setMovementForm({...movementForm, activity_level: e.target.value as ActivityLevel})}
                                >
                                    {activityLevels.map((level) => (
                                        <option key={level.value} value={level.value}>
                                            {level.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Active Minutes</label>
                                <input
                                    type="number"
                                    value={movementForm.active_minutes}
                                    onChange={(e) => setMovementForm({...movementForm, active_minutes: parseFloat(e.target.value)})}
                                    min="0"
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    value={movementForm.notes}
                                    onChange={(e) => setMovementForm({...movementForm, notes: e.target.value})}
                                    placeholder="Any additional notes..."
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowMovementModal(false)}>Cancel</button>
                                <button type="submit" disabled={logMovementMutation.isPending}>
                                    {logMovementMutation.isPending ? 'Logging...' : 'Log Movement'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Exercise Modal */}
            {showExerciseModal && (
                <div className="modal-overlay" onClick={() => setShowExerciseModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h3>Log Exercise Entry</h3>
                        <form onSubmit={(e) => { e.preventDefault(); submitExercise(); }}>
                            <div className="form-group">
                                <label>Exercise Type</label>
                                <select
                                    value={exerciseForm.exercise_type}
                                    onChange={(e) => setExerciseForm({...exerciseForm, exercise_type: e.target.value})}
                                >
                                    {exerciseTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.emoji} {type.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Duration (minutes)</label>
                                    <input
                                        type="number"
                                        value={exerciseForm.duration}
                                        onChange={(e) => setExerciseForm({...exerciseForm, duration: parseFloat(e.target.value)})}
                                        min="1"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Intensity</label>
                                    <select
                                        value={exerciseForm.intensity}
                                        onChange={(e) => setExerciseForm({...exerciseForm, intensity: e.target.value})}
                                    >
                                        <option value="low">Low</option>
                                        <option value="moderate">Moderate</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Distance (km, optional)</label>
                                <input
                                    type="number"
                                    value={exerciseForm.distance || ''}
                                    onChange={(e) => setExerciseForm({...exerciseForm, distance: e.target.value ? parseFloat(e.target.value) : undefined})}
                                    min="0"
                                    step="0.1"
                                />
                            </div>

                            <div className="form-group">
                                <label>Energy Level (1-10)</label>
                                <input
                                    type="number"
                                    value={exerciseForm.energy_level || ''}
                                    onChange={(e) => setExerciseForm({...exerciseForm, energy_level: e.target.value ? parseInt(e.target.value) : undefined})}
                                    min="1"
                                    max="10"
                                />
                            </div>

                            <div className="form-group">
                                <label>Notes</label>
                                <textarea
                                    value={exerciseForm.notes}
                                    onChange={(e) => setExerciseForm({...exerciseForm, notes: e.target.value})}
                                    placeholder="How did you feel? Any observations..."
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowExerciseModal(false)}>Cancel</button>
                                <button type="submit" disabled={logExerciseMutation.isPending}>
                                    {logExerciseMutation.isPending ? 'Logging...' : 'Log Exercise'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Camera Modal */}
            <CameraModal
                isOpen={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onFoodDetected={handleFoodDetected}
            />
        </div>
    );
}