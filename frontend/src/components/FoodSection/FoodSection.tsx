/**
 * Enhanced Food Section Component
 * Three input methods: Text search with ML, Camera detection, Manual entry
 * Integrated calorie calculations and food tracking
 */

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Apple,
    Plus,
    Camera,
    Trash2,
    Edit2,
    Search,
    Loader,
    AlertCircle,
} from 'lucide-react';
import { CameraModal } from '../Camera/CameraModal';
import {
    detectFoodByName,
    detectFoodFromImage,
    calculateTotalCalories,
    lookupFoodByName,
    type FoodDetectionResult,
    type FoodEntry,
} from '../../utils/foodAnalysis';
import './FoodSection.css';

interface FoodSectionProps {
    date: string;
    onFoodAdded?: (food: FoodEntry, totalCalories?: number) => void;
    onFoodRemoved?: (foodId: string, totalCalories?: number) => void;
}

export function FoodSection({ date, onFoodAdded, onFoodRemoved }: FoodSectionProps) {
    // Local state for food tracking
    const [foods, setFoods] = useState<FoodEntry[]>([]);
    const [inputMethod, setInputMethod] = useState<'search' | 'camera' | 'manual'>('search');
    const [showCameraModal, setShowCameraModal] = useState(false);

    // Search input state
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<FoodDetectionResult | null>(null);

    // Manual entry state
    const [manualForm, setManualForm] = useState({
        foodName: '',
        calories: 0,
        portion: '1 serving',
    });

    // Calculate totals
    const totalCalories = useMemo(() => calculateTotalCalories(foods), [foods]);
    const recommendedDaily = 2000; // This could come from user profile
    const netCalories = totalCalories;

    // Handle food search by name (with ML detection)
    const handleFoodSearch = async (query: string) => {
        if (query.length < 2) {
            setSearchResults(null);
            setSearchError(null);
            return;
        }

        setIsSearching(true);
        setSearchError(null);

        try {
            // Try exact match first
            const exactMatch = lookupFoodByName(query);
            if (exactMatch) {
                setSearchResults(exactMatch);
            } else {
                // Use ML-based detection (mock for now)
                const detected = await detectFoodByName(query);
                if (detected) {
                    setSearchResults(detected);
                } else {
                    setSearchError(`No food found for "${query}". Try manual entry.`);
                }
            }
        } catch (error) {
            setSearchError('Error detecting food. Please try again.');
            console.error('Food detection error:', error);
        } finally {
            setIsSearching(false);
        }
    };

    // Add food from search result
    const addFoodFromSearch = (result: FoodDetectionResult) => {
        const foodEntry: FoodEntry = {
            id: `${Date.now()}-${Math.random()}`,
            foodName: result.foodName,
            calories: result.calories,
            portion: result.portion,
            inputSource: 'text-search',
            timestamp: new Date().toISOString(),
            category: result.category,
        };

        setFoods([...foods, foodEntry]);
        setSearchQuery('');
        setSearchResults(null);
        const updatedFoods = [...foods, foodEntry];
        const newTotal = updatedFoods.reduce((sum, f) => sum + f.calories, 0);
        onFoodAdded?.(foodEntry, newTotal);
    };

    // Handle food detection from camera
    const handleFoodDetected = async (food: FoodDetectionResult) => {
        try {
            // Use food detection result directly
            const foodEntry: FoodEntry = {
                id: `${Date.now()}-${Math.random()}`,
                foodName: food.foodName,
                calories: food.calories,
                portion: food.portion,
                inputSource: 'camera',
                timestamp: new Date().toISOString(),
                category: food.category,
            };

            setFoods([...foods, foodEntry]);
            setShowCameraModal(false);
            onFoodAdded?.(foodEntry);
        } catch (error) {
            console.error('Error processing camera food:', error);
        }
    };

    // Add manual food entry
    const handleManualAdd = () => {
        if (!manualForm.foodName.trim() || manualForm.calories <= 0) {
            setSearchError('Please enter food name and calories');
            return;
        }

        const foodEntry: FoodEntry = {
            id: `${Date.now()}-${Math.random()}`,
            foodName: manualForm.foodName,
            calories: manualForm.calories,
            portion: manualForm.portion,
            inputSource: 'manual',
            timestamp: new Date().toISOString(),
            category: 'Other',
        };

        setFoods([...foods, foodEntry]);
        setManualForm({ foodName: '', calories: 0, portion: '1 serving' });
        const updatedFoods = [...foods, foodEntry];
        const newTotal = updatedFoods.reduce((sum, f) => sum + f.calories, 0);
        onFoodAdded?.(foodEntry, newTotal);
    };

    // Remove food entry
    const removeFood = (foodId: string) => {
        const updatedFoods = foods.filter(f => f.id !== foodId);
        setFoods(updatedFoods);
        const newTotal = updatedFoods.reduce((sum, f) => sum + f.calories, 0);
        onFoodRemoved?.(foodId, newTotal);
    };

    const caloriePercentage = (totalCalories / recommendedDaily) * 100;
    const isOverEating = totalCalories > recommendedDaily;

    return (
        <div className="food-section">
            <div className="food-header">
                <h3>🍎 Food Intake</h3>
                <div className="calorie-badge">
                    {totalCalories} / {recommendedDaily} cal
                </div>
            </div>

            {/* Calorie Progress Bar */}
            <div className="calorie-progress">
                <div className="progress-bar-container">
                    <div 
                        className={`progress-bar ${isOverEating ? 'over' : 'normal'}`}
                        style={{ width: `${Math.min(caloriePercentage, 100)}%` }}
                    />
                </div>
                <div className="progress-text">
                    <span>{Math.round(caloriePercentage)}% of daily intake</span>
                    {isOverEating && (
                        <span className="warning">
                            <AlertCircle size={14} /> +{totalCalories - recommendedDaily} cal over
                        </span>
                    )}
                </div>
            </div>

            {/* Input Method Selector */}
            <div className="input-method-selector">
                <button
                    className={`method-button ${inputMethod === 'search' ? 'active' : ''}`}
                    onClick={() => setInputMethod('search')}
                >
                    <Search size={16} />
                    Search
                </button>
                <button
                    className={`method-button ${inputMethod === 'camera' ? 'active' : ''}`}
                    onClick={() => {
                        setInputMethod('camera');
                        setShowCameraModal(true);
                    }}
                >
                    <Camera size={16} />
                    Photo
                </button>
                <button
                    className={`method-button ${inputMethod === 'manual' ? 'active' : ''}`}
                    onClick={() => setInputMethod('manual')}
                >
                    <Plus size={16} />
                    Manual
                </button>
            </div>

            {/* Search Input Method */}
            {inputMethod === 'search' && (
                <div className="input-method-panel">
                    <div className="search-input-wrapper">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search food (e.g., Apple, Salmon, Pizza)..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                handleFoodSearch(e.target.value);
                            }}
                            disabled={isSearching}
                        />
                        {isSearching && <Loader size={18} className="spinner" />}
                    </div>

                    {/* Search Results */}
                    {searchError && (
                        <div className="error-message">
                            <AlertCircle size={16} />
                            {searchError}
                        </div>
                    )}

                    {searchResults && (
                        <div className="search-result-card">
                            <div className="result-header">
                                <div className="result-info">
                                    <h4>{searchResults.foodName}</h4>
                                    <span className="category-badge">{searchResults.category}</span>
                                    <p className="portion-text">{searchResults.portion}</p>
                                </div>
                                <div className="result-calories">
                                    <div className="calorie-value">{searchResults.calories}</div>
                                    <div className="calorie-label">cal</div>
                                </div>
                            </div>
                            <div className="result-macros">
                                <span className="macro">
                                    <strong>Protein:</strong> {searchResults.proteins?.toFixed(1)}g
                                </span>
                                <span className="macro">
                                    <strong>Carbs:</strong> {searchResults.carbs?.toFixed(1)}g
                                </span>
                                <span className="macro">
                                    <strong>Fat:</strong> {searchResults.fat?.toFixed(1)}g
                                </span>
                            </div>
                            <button
                                className="add-result-button"
                                onClick={() => addFoodFromSearch(searchResults)}
                            >
                                <Plus size={16} /> Add to Tracker
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Manual Entry Method */}
            {inputMethod === 'manual' && (
                <div className="input-method-panel">
                    <div className="manual-form">
                        <div className="form-group">
                            <label>Food Name</label>
                            <input
                                type="text"
                                placeholder="Enter food name..."
                                value={manualForm.foodName}
                                onChange={(e) => setManualForm({
                                    ...manualForm,
                                    foodName: e.target.value
                                })}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Calories</label>
                                <input
                                    type="number"
                                    placeholder="0"
                                    value={manualForm.calories}
                                    onChange={(e) => setManualForm({
                                        ...manualForm,
                                        calories: parseFloat(e.target.value) || 0
                                    })}
                                    min="0"
                                />
                            </div>

                            <div className="form-group">
                                <label>Portion</label>
                                <input
                                    type="text"
                                    placeholder="1 serving"
                                    value={manualForm.portion}
                                    onChange={(e) => setManualForm({
                                        ...manualForm,
                                        portion: e.target.value
                                    })}
                                />
                            </div>
                        </div>

                        <button
                            className="add-manual-button"
                            onClick={handleManualAdd}
                        >
                            <Plus size={16} /> Add Entry
                        </button>
                    </div>
                </div>
            )}

            {/* Food Entries List */}
            <div className="food-entries">
                {foods.length === 0 ? (
                    <div className="empty-state">
                        <Apple size={40} />
                        <p>No foods added yet. Start tracking your meals!</p>
                    </div>
                ) : (
                    foods.map((food) => (
                        <div key={food.id} className="food-entry-card">
                            <div className="entry-main">
                                <div className="entry-info">
                                    <h4>{food.foodName}</h4>
                                    <span className="entry-category">{food.category}</span>
                                    <p className="entry-portion">{food.portion}</p>
                                </div>
                                <div className="entry-calories">
                                    <span className="calories-value">{food.calories}</span>
                                    <span className="calories-unit">cal</span>
                                </div>
                            </div>
                            <div className="entry-actions">
                                <button
                                    className="edit-btn"
                                    title="Edit (coming soon)"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    className="delete-btn"
                                    onClick={() => removeFood(food.id)}
                                    title="Delete"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Calorie Summary */}
            {foods.length > 0 && (
                <div className="calorie-summary">
                    <div className="summary-row">
                        <span>Total Consumed:</span>
                        <strong>{totalCalories} cal</strong>
                    </div>
                    <div className="summary-row">
                        <span>Recommended Daily:</span>
                        <strong>{recommendedDaily} cal</strong>
                    </div>
                    <div className={`summary-row ${isOverEating ? 'over' : 'under'}`}>
                        <span>Balance:</span>
                        <strong>
                            {isOverEating ? '+' : '-'}{Math.abs(recommendedDaily - totalCalories)} cal
                        </strong>
                    </div>
                    <p className="summary-message">
                        {isOverEating
                            ? `You've consumed ${totalCalories - recommendedDaily} more calories than recommended. Consider a light walk to balance it out! 🚶‍♀️`
                            : `You have ${recommendedDaily - totalCalories} calories left. Keep up the balance! ✨`
                        }
                    </p>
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
