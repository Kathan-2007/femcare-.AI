"""
Activity tracking router for FemCare AI.
Handles food intake, movement, exercise logging and calorie calculations.
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from datetime import date, timedelta, datetime
from typing import List, Optional
import math

from app.database import get_db
from app import models, schemas
from app.security import get_current_user
from agent.tools.symptom_activity_analyzer import SymptomActivityAnalyzer, SymptomData

router = APIRouter(prefix="/api/activities", tags=["Activity Tracking"])


def calculate_bmr(weight: float, height: float, age: int, gender: str = "female") -> float:
    """
    Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation.
    """
    if gender.lower() == "female":
        return 10 * weight + 6.25 * height - 5 * age - 5
    else:
        return 10 * weight + 6.25 * height - 5 * age + 5


def calculate_tdee(bmr: float, activity_level: str) -> float:
    """
    Calculate Total Daily Energy Expenditure based on activity level.
    """
    multipliers = {
        "sedentary": 1.2,
        "lightly_active": 1.375,
        "moderately_active": 1.55,
        "very_active": 1.725,
        "extremely_active": 1.9
    }
    return bmr * multipliers.get(activity_level, 1.55)


def estimate_calories_burned(exercise_type: str, duration: float, weight: float, intensity: str = "moderate") -> float:
    """
    Estimate calories burned for different exercises.
    Simplified MET-based calculation.
    """
    # MET values for different exercises
    met_values = {
        "walking": 3.8,
        "running": 8.3,
        "cycling": 6.8,
        "swimming": 7.0,
        "yoga": 2.5,
        "pilates": 3.0,
        "strength_training": 3.0,
        "hiit": 8.0,
        "cardio": 6.0,
        "stretching": 2.3
    }

    met = met_values.get(exercise_type.lower(), 3.0)

    # Adjust for intensity
    if intensity == "low":
        met *= 0.8
    elif intensity == "high":
        met *= 1.2

    # Calories = MET * weight (kg) * time (hours)
    return met * weight * (duration / 60)


def get_cycle_phase(user: models.User, target_date: date, db: Session) -> Optional[str]:
    """
    Determine the menstrual cycle phase for a given date.
    """
    # Get the most recent cycle that includes or precedes the target date
    cycle = db.query(models.CycleEntry).filter(
        models.CycleEntry.user_id == user.id,
        models.CycleEntry.start_date <= target_date
    ).order_by(desc(models.CycleEntry.start_date)).first()

    if not cycle:
        return None

    days_since_start = (target_date - cycle.start_date).days

    # Simplified phase calculation (28-day cycle assumption)
    if days_since_start <= 5:  # Menstrual phase
        return "menstrual"
    elif days_since_start <= 13:  # Follicular phase
        return "follicular"
    elif days_since_start <= 16:  # Ovulation phase
        return "ovulation"
    else:  # Luteal phase
        return "luteal"


def get_exercise_suggestions(
    cycle_phase: Optional[str] = None,
    energy_level: Optional[int] = None,
    user_id: Optional[int] = None,
    db: Optional[Session] = None
) -> List[schemas.ExerciseSuggestion]:
    """
    Get exercise suggestions based on cycle phase, energy level, and recent symptoms.
    Uses ML-driven symptom analysis for personalized recommendations.
    """
    analyzer = SymptomActivityAnalyzer()

    # Get recent symptoms if user_id and db provided
    recent_symptoms = []
    if user_id and db:
        # Get symptoms from last 7 days
        week_ago = date.today() - timedelta(days=7)
        symptom_entries = db.query(models.Symptom).filter(
            models.Symptom.user_id == user_id,
            models.Symptom.date >= week_ago
        ).order_by(desc(models.Symptom.date)).all()

        recent_symptoms = [
            SymptomData(
                date=s.date,
                symptom_type=s.symptom_type,
                severity=s.severity,
                category=s.category,
                duration_hours=s.duration_hours,
                description=s.description
            )
            for s in symptom_entries
        ]

    # Analyze symptoms for activity recommendations
    if recent_symptoms:
        analysis_result = analyzer.analyze_symptoms_for_activity(
            recent_symptoms, cycle_phase, days_lookback=7
        )

        # Convert ML recommendations to schema format
        suggestions = []
        for rec in analysis_result["recommendations"]:
            suggestion = schemas.ExerciseSuggestion(
                exercise_type=rec.activity_type,
                duration_minutes=rec.duration_minutes,
                estimated_calories=estimate_calories_burned(
                    rec.activity_type.lower().replace(" ", "_"),
                    rec.duration_minutes,
                    65  # default weight, will be updated with user data
                ),
                safety_tips=rec.precautions,
                benefits=rec.benefits,
                intensity_level=rec.intensity_level,
                restrictions=rec.restrictions,
                confidence_score=rec.confidence_score
            )
            suggestions.append(suggestion)

        return suggestions[:3]  # Return top 3 recommendations

    # Fallback to cycle-phase based suggestions if no symptoms
    return get_cycle_based_suggestions(cycle_phase, energy_level)


def get_cycle_based_suggestions(
    cycle_phase: Optional[str],
    energy_level: Optional[int] = None
) -> List[schemas.ExerciseSuggestion]:
    """
    Legacy cycle-phase based exercise suggestions (fallback).
    """
    suggestions = []

    if cycle_phase == "menstrual":
        suggestions = [
            schemas.ExerciseSuggestion(
                exercise_type="Light Stretching",
                duration_minutes=15,
                estimated_calories=50,
                safety_tips=["Listen to your body", "Stop if you feel pain", "Stay hydrated"],
                benefits="Reduces cramps and improves circulation",
                intensity_level="light",
                restrictions=["moderate_pain"],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Yoga",
                duration_minutes=20,
                estimated_calories=70,
                safety_tips=["Choose gentle poses", "Use props for support", "Focus on breathing"],
                benefits="Relieves tension and promotes relaxation",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Slow Walking",
                duration_minutes=20,
                estimated_calories=80,
                safety_tips=["Keep pace comfortable", "Wear supportive shoes", "Take breaks as needed"],
                benefits="Light cardio without strain",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.8
            )
        ]
    elif cycle_phase == "follicular":
        suggestions = [
            schemas.ExerciseSuggestion(
                exercise_type="Brisk Walking",
                duration_minutes=30,
                estimated_calories=120,
                safety_tips=["Build gradually", "Maintain good posture", "Stay hydrated"],
                benefits="Boosts energy and mood",
                intensity_level="moderate",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Bodyweight Workouts",
                duration_minutes=25,
                estimated_calories=150,
                safety_tips=["Start with basics", "Focus on form", "Rest between sets"],
                benefits="Builds strength during high-energy phase",
                intensity_level="moderate",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Light Cycling",
                duration_minutes=25,
                estimated_calories=140,
                safety_tips=["Adjust resistance as needed", "Wear helmet", "Start slow"],
                benefits="Low-impact cardio",
                intensity_level="moderate",
                restrictions=[],
                confidence_score=0.8
            )
        ]
    elif cycle_phase == "ovulation":
        suggestions = [
            schemas.ExerciseSuggestion(
                exercise_type="Strength Training",
                duration_minutes=30,
                estimated_calories=180,
                safety_tips=["Warm up properly", "Use appropriate weights", "Rest between sets"],
                benefits="Peak strength and power phase",
                intensity_level="moderate",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="HIIT",
                duration_minutes=20,
                estimated_calories=160,
                safety_tips=["Monitor intensity", "Stay hydrated", "Cool down properly"],
                benefits="High-energy cardio burst",
                intensity_level="high",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Cardio Workouts",
                duration_minutes=30,
                estimated_calories=200,
                safety_tips=["Choose enjoyable activity", "Maintain steady pace", "Breathe deeply"],
                benefits="Maximize energy window",
                intensity_level="moderate",
                restrictions=[],
                confidence_score=0.8
            )
        ]
    elif cycle_phase == "luteal":
        suggestions = [
            schemas.ExerciseSuggestion(
                exercise_type="Pilates",
                duration_minutes=25,
                estimated_calories=100,
                safety_tips=["Focus on core stability", "Breathe deeply", "Modify as needed"],
                benefits="Gentle strength and flexibility",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Low-Impact Cardio",
                duration_minutes=25,
                estimated_calories=120,
                safety_tips=["Keep movements smooth", "Listen to body signals", "Stay comfortable"],
                benefits="Maintain activity without overexertion",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.8
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Relaxing Yoga",
                duration_minutes=20,
                estimated_calories=70,
                safety_tips=["Choose restorative poses", "Use props", "Focus on relaxation"],
                benefits="Reduces PMS symptoms and stress",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.8
            )
        ]
    else:
        # Default suggestions when cycle phase is unknown
        suggestions = [
            schemas.ExerciseSuggestion(
                exercise_type="Walking",
                duration_minutes=20,
                estimated_calories=80,
                safety_tips=["Start slow", "Stay hydrated", "Listen to your body"],
                benefits="General health and mood improvement",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.7
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Gentle Yoga",
                duration_minutes=15,
                estimated_calories=50,
                safety_tips=["Choose comfortable poses", "Breathe deeply", "Rest when needed"],
                benefits="Flexibility and stress relief",
                intensity_level="light",
                restrictions=[],
                confidence_score=0.7
            ),
            schemas.ExerciseSuggestion(
                exercise_type="Stretching",
                duration_minutes=10,
                estimated_calories=30,
                safety_tips=["Move slowly", "Don't force stretches", "Breathe through discomfort"],
                benefits="Improved circulation and reduced tension",
                intensity_level="very_light",
                restrictions=[],
                confidence_score=0.7
            )
        ]

    # Adjust based on energy level
    if energy_level is not None:
        if energy_level <= 3:  # Low energy
            for suggestion in suggestions:
                suggestion.duration_minutes = max(5, suggestion.duration_minutes // 2)
                suggestion.estimated_calories = suggestion.estimated_calories // 2
        elif energy_level >= 8:  # High energy
            for suggestion in suggestions:
                suggestion.duration_minutes = min(45, suggestion.duration_minutes + 5)
                suggestion.estimated_calories = int(suggestion.estimated_calories * 1.2)

    return suggestions


@router.post("/food", response_model=schemas.FoodEntryResponse)
async def log_food_entry(
    entry: schemas.FoodEntryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Log a food entry.
    """
    db_entry = models.FoodEntry(
        user_id=current_user.id,
        **entry.dict()
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.get("/food", response_model=List[schemas.FoodEntryResponse])
async def get_food_entries(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get food entries for the current user.
    """
    query = db.query(models.FoodEntry).filter(models.FoodEntry.user_id == current_user.id)

    if start_date:
        query = query.filter(models.FoodEntry.date >= start_date)
    if end_date:
        query = query.filter(models.FoodEntry.date <= end_date)

    return query.order_by(desc(models.FoodEntry.date)).all()


@router.post("/movement", response_model=schemas.MovementEntryResponse)
async def log_movement_entry(
    entry: schemas.MovementEntryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Log a movement entry.
    """
    # Estimate calories burned if not provided
    if entry.calories_burned is None and current_user.weight:
        # Rough estimate based on steps and activities
        calories_from_steps = (entry.steps / 2000) * 100  # ~100 calories per 2000 steps
        calories_from_activities = 0

        if entry.cycling_duration > 0:
            calories_from_activities += estimate_calories_burned("cycling", entry.cycling_duration, current_user.weight)
        if entry.workout_duration > 0:
            calories_from_activities += estimate_calories_burned("cardio", entry.workout_duration, current_user.weight)

        entry.calories_burned = calories_from_steps + calories_from_activities

    db_entry = models.MovementEntry(
        user_id=current_user.id,
        **entry.dict()
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.get("/movement", response_model=List[schemas.MovementEntryResponse])
async def get_movement_entries(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get movement entries for the current user.
    """
    query = db.query(models.MovementEntry).filter(models.MovementEntry.user_id == current_user.id)

    if start_date:
        query = query.filter(models.MovementEntry.date >= start_date)
    if end_date:
        query = query.filter(models.MovementEntry.date <= end_date)

    return query.order_by(desc(models.MovementEntry.date)).all()


@router.post("/exercise", response_model=schemas.ExerciseEntryResponse)
async def log_exercise_entry(
    entry: schemas.ExerciseEntryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Log an exercise entry.
    """
    # Determine cycle phase if not provided
    if entry.cycle_phase is None:
        entry.cycle_phase = get_cycle_phase(current_user, entry.date, db)

    # Estimate calories burned if not provided
    if entry.calories_burned is None and current_user.weight:
        entry.calories_burned = estimate_calories_burned(
            entry.exercise_type, entry.duration, current_user.weight, entry.intensity
        )

    db_entry = models.ExerciseEntry(
        user_id=current_user.id,
        **entry.dict()
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@router.get("/exercise", response_model=List[schemas.ExerciseEntryResponse])
async def get_exercise_entries(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get exercise entries for the current user.
    """
    query = db.query(models.ExerciseEntry).filter(models.ExerciseEntry.user_id == current_user.id)

    if start_date:
        query = query.filter(models.ExerciseEntry.date >= start_date)
    if end_date:
        query = query.filter(models.ExerciseEntry.date <= end_date)

    return query.order_by(desc(models.ExerciseEntry.date)).all()


@router.get("/summary/{target_date}", response_model=schemas.ActivitySummaryResponse)
async def get_activity_summary(
    target_date: date,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get activity summary for a specific date.
    """
    # Get or create summary
    summary = db.query(models.ActivitySummary).filter(
        models.ActivitySummary.user_id == current_user.id,
        models.ActivitySummary.date == target_date
    ).first()

    if not summary:
        # Calculate summary from individual entries
        food_entries = db.query(models.FoodEntry).filter(
            models.FoodEntry.user_id == current_user.id,
            models.FoodEntry.date == target_date
        ).all()

        movement_entries = db.query(models.MovementEntry).filter(
            models.MovementEntry.user_id == current_user.id,
            models.MovementEntry.date == target_date
        ).all()

        exercise_entries = db.query(models.ExerciseEntry).filter(
            models.ExerciseEntry.user_id == current_user.id,
            models.ExerciseEntry.date == target_date
        ).all()

        # Calculate totals
        calories_consumed = sum(entry.calories or 0 for entry in food_entries)
        calories_burned = sum(entry.calories_burned or 0 for entry in movement_entries)
        calories_burned += sum(entry.calories_burned or 0 for entry in exercise_entries)

        total_steps = sum(entry.steps for entry in movement_entries)
        total_active_minutes = sum(entry.active_minutes for entry in movement_entries)
        total_active_minutes += sum(entry.duration for entry in exercise_entries)

        exercise_sessions = len(exercise_entries)

        # Calculate BMR if we have the required data
        bmr = None
        if current_user.weight and current_user.height and current_user.date_of_birth:
            age = (date.today() - current_user.date_of_birth).days // 365
            bmr = calculate_bmr(current_user.weight, current_user.height, age)

        # Calculate TDEE
        tdee = calculate_tdee(bmr or 1800, current_user.activity_level) if bmr else 2000

        net_calories = calories_consumed - calories_burned

        # Determine calorie balance
        if abs(net_calories) < 100:
            balance = "maintenance"
        elif net_calories > 0:
            balance = "surplus"
        else:
            balance = "deficit"

        # Weight goal guidance
        target_calories = tdee
        if current_user.weight and current_user.height:
            # BMI-based guidance
            bmi = current_user.weight / ((current_user.height / 100) ** 2)
            if bmi < 18.5:
                weight_goal = "gain"
                target_calories += 300
            elif bmi > 25:
                weight_goal = "lose"
                target_calories -= 500
            else:
                weight_goal = "maintain"
        else:
            weight_goal = "maintain"

        cycle_phase = get_cycle_phase(current_user, target_date, db)

        # Create summary
        summary = models.ActivitySummary(
            user_id=current_user.id,
            date=target_date,
            calories_consumed=calories_consumed,
            calories_burned=calories_burned,
            basal_metabolic_rate=bmr,
            net_calories=net_calories,
            calorie_balance=balance,
            target_calories=target_calories,
            weight_goal_status=weight_goal,
            total_steps=total_steps,
            total_active_minutes=total_active_minutes,
            exercise_sessions=exercise_sessions,
            cycle_phase=cycle_phase
        )
        db.add(summary)
        db.commit()
        db.refresh(summary)

    return summary


@router.get("/analysis/{target_date}", response_model=schemas.ActivityAnalysis)
async def get_activity_analysis(
    target_date: date,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive activity analysis with suggestions.
    """
    summary = await get_activity_summary(target_date, current_user, db)

    # Get recent energy level from exercises
    recent_exercises = db.query(models.ExerciseEntry).filter(
        models.ExerciseEntry.user_id == current_user.id,
        models.ExerciseEntry.date >= target_date - timedelta(days=7),
        models.ExerciseEntry.energy_level.isnot(None)
    ).order_by(desc(models.ExerciseEntry.date)).limit(5).all()

    avg_energy = None
    if recent_exercises:
        avg_energy = sum(ex.energy_level for ex in recent_exercises) / len(recent_exercises)

    suggestions = get_exercise_suggestions(summary.cycle_phase, avg_energy, current_user.id, db)

    # Generate recommendations
    recommendations = []
    if summary.calories_consumed > summary.target_calories * 1.2:
        recommendations.append("Consider portion control to align with your goals")
    elif summary.calories_consumed < summary.target_calories * 0.8:
        recommendations.append("You might need more calories for sustained energy")

    if summary.total_active_minutes < 30:
        recommendations.append("Aim for at least 30 minutes of activity daily")
    elif summary.total_active_minutes > 120:
        recommendations.append("Great job staying active! Remember to include rest days")

    if summary.cycle_phase:
        recommendations.append(f"During {summary.cycle_phase} phase, focus on gentle, restorative activities")

    return schemas.ActivityAnalysis(
        date=target_date,
        calories_consumed=summary.calories_consumed,
        calories_burned=summary.calories_burned,
        net_calories=summary.net_calories,
        calorie_balance=summary.calorie_balance,
        target_calories=summary.target_calories,
        weight_goal_guidance=summary.weight_goal_status,
        exercise_suggestions=suggestions,
        cycle_phase=summary.cycle_phase,
        recommendations=recommendations
    )