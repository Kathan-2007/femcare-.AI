/**
 * Activity Summary Component
 * Displays comprehensive health metrics and calorie balance
 */

import React, { useMemo } from 'react';
import { Apple, Flame, TrendingUp, Target, Heart, AlertCircle, CheckCircle } from 'lucide-react';
import './ActivitySummary.css';

interface ActivitySummaryProps {
    caloriesConsumed: number;
    caloriesBurned: number;
    tdee: number;
    cyclePhase: string;
}

export const ActivitySummary: React.FC<ActivitySummaryProps> = ({
    caloriesConsumed,
    caloriesBurned,
    tdee,
    cyclePhase,
}) => {
    const netCalories = caloriesConsumed - caloriesBurned;
    const balance = tdee - netCalories;
    const percentageOfTdee = (netCalories / tdee) * 100;

    const { status, statusIcon, message, recommendation } = useMemo(() => {
        if (netCalories > tdee * 1.2) {
            return {
                status: 'Over Target',
                statusIcon: '📈',
                message: `You've consumed ${Math.round(netCalories - tdee)} more calories than recommended.`,
                recommendation: 'Consider a gentle walk or light exercise to balance it out.',
            };
        } else if (netCalories > tdee * 0.8) {
            return {
                status: 'On Track',
                statusIcon: '✅',
                message: 'You\'re maintaining a great calorie balance!',
                recommendation: 'Keep up this balanced approach to nutrition.',
            };
        } else if (netCalories > tdee * 0.5) {
            return {
                status: 'Under Target',
                statusIcon: '📉',
                message: `You still have ${Math.round(tdee - netCalories)} calories to reach your target.`,
                recommendation: 'Add a healthy snack to complete your nutritional needs.',
            };
        } else {
            return {
                status: 'Well Under',
                statusIcon: '⚠️',
                message: `You've consumed significantly less (${Math.round(tdee - netCalories)} cal below target).`,
                recommendation: 'Make sure you\'re getting enough nutrition for your body.',
            };
        }
    }, [netCalories, tdee]);

    return (
        <div className="activity-summary">
            {/* Header with Status */}
            <div className="summary-header">
                <div className="header-title">
                    <h2>📊 Daily Summary</h2>
                    <span className="cycle-phase">{cyclePhase}</span>
                </div>
                <div className="status-badge">
                    <span className="status-icon">{statusIcon}</span>
                    <span className="status-text">{status}</span>
                </div>
            </div>

            {/* Main Metrics */}
            <div className="metrics-grid">
                <div className="metric-card consumed">
                    <div className="metric-icon">
                        <Apple size={24} />
                    </div>
                    <div className="metric-content">
                        <p className="metric-label">Consumed</p>
                        <h3 className="metric-value">{caloriesConsumed}</h3>
                        <p className="metric-unit">calories</p>
                    </div>
                </div>

                <div className="metric-card burned">
                    <div className="metric-icon">
                        <Flame size={24} />
                    </div>
                    <div className="metric-content">
                        <p className="metric-label">Burned</p>
                        <h3 className="metric-value">{caloriesBurned}</h3>
                        <p className="metric-unit">calories</p>
                    </div>
                </div>

                <div className="metric-card net">
                    <div className="metric-icon">
                        <TrendingUp size={24} />
                    </div>
                    <div className="metric-content">
                        <p className="metric-label">Net</p>
                        <h3 className="metric-value">{netCalories}</h3>
                        <p className="metric-unit">calories</p>
                    </div>
                </div>

                <div className="metric-card target">
                    <div className="metric-icon">
                        <Target size={24} />
                    </div>
                    <div className="metric-content">
                        <p className="metric-label">Target</p>
                        <h3 className="metric-value">{tdee}</h3>
                        <p className="metric-unit">calories</p>
                    </div>
                </div>
            </div>

            {/* Progress Visualization */}
            <div className="progress-section">
                <div className="progress-header">
                    <span>Daily Progress</span>
                    <span className="percentage">{Math.round(percentageOfTdee)}% of target</span>
                </div>

                <div className="progress-bar-container">
                    <div className="progress-bar-background">
                        <div className="target-line" style={{ left: '100%' }} />
                        <div
                            className={`progress-bar-fill ${percentageOfTdee > 100 ? 'over' : 'normal'}`}
                            style={{ width: `${Math.min(percentageOfTdee, 100)}%` }}
                        />
                    </div>
                    <div className="progress-labels">
                        <span>0</span>
                        <span>{tdee}</span>
                    </div>
                </div>

                {percentageOfTdee > 100 && (
                    <div className="over-target">
                        +{Math.round(netCalories - tdee)} cal over
                    </div>
                )}
            </div>

            {/* Status Message */}
            <div className={`status-message ${status.toLowerCase().replace(' ', '-')}`}>
                <div className="message-icon">
                    {status === 'On Track' ? (
                        <CheckCircle size={20} />
                    ) : (
                        <AlertCircle size={20} />
                    )}
                </div>
                <div className="message-content">
                    <p className="message-text">{message}</p>
                    <p className="recommendation">{recommendation}</p>
                </div>
            </div>

            {/* Balance Details */}
            <div className="balance-details">
                <div className="detail-row">
                    <span className="detail-label">Calories Remaining:</span>
                    <span className={`detail-value ${balance < 0 ? 'over' : 'under'}`}>
                        {balance < 0 ? `+${Math.abs(balance)}` : balance}
                    </span>
                </div>
                <div className="detail-row">
                    <span className="detail-label">Daily Surplus/Deficit:</span>
                    <span className={`detail-value ${balance < 0 ? 'surplus' : 'deficit'}`}>
                        {balance < 0 
                            ? `${Math.abs(balance)} cal surplus`
                            : `${balance} cal deficit`
                        }
                    </span>
                </div>
            </div>

            {/* Tips Section */}
            <div className="tips-section">
                <h4>💡 Tips for Today</h4>
                <ul className="tips-list">
                    {netCalories < tdee * 0.5 && (
                        <li>🍎 Make sure to eat enough - your body needs fuel!</li>
                    )}
                    {netCalories > tdee * 1.2 && (
                        <li>🚶‍♀️ A light walk after meals can aid digestion</li>
                    )}
                    {cyclePhase === 'menstrual' && (
                        <li>🩸 Iron-rich foods like spinach and nuts are extra beneficial now</li>
                    )}
                    {cyclePhase === 'ovulation' && (
                        <li>💪 Your body has peak energy - great time for challenging exercises!</li>
                    )}
                    {cyclePhase === 'luteal_late' && (
                        <li>😴 Prioritize rest and recovery - your body needs it</li>
                    )}
                    <li>💧 Remember to stay hydrated throughout the day</li>
                </ul>
            </div>
        </div>
    );
};
