"""
Symptom-Activity Analyzer Tool for FemCare AI Agent.
Analyzes symptoms and provides activity recommendations based on symptom patterns.
Uses ML-based pattern recognition to suggest appropriate activities.
"""

from datetime import date, timedelta
from typing import List, Dict, Optional, Tuple
import numpy as np
from dataclasses import dataclass
from enum import Enum


class SymptomSeverity(Enum):
    MILD = "mild"
    MODERATE = "moderate"
    SEVERE = "severe"


class ActivityRestriction(Enum):
    NONE = "none"
    LIGHT = "light"
    MODERATE = "moderate"
    SEVERE = "severe"


@dataclass
class SymptomData:
    """Represents a symptom entry for analysis."""
    date: date
    symptom_type: str
    severity: int  # 1-10
    category: str
    duration_hours: Optional[float] = None
    description: Optional[str] = None


@dataclass
class ActivityRecommendation:
    """Activity recommendation based on symptom analysis."""
    activity_type: str
    duration_minutes: int
    intensity_level: str
    restrictions: List[str]
    benefits: str
    precautions: List[str]
    confidence_score: float


class SymptomActivityAnalyzer:
    """
    Analyzes symptoms and provides ML-driven activity recommendations.
    Uses pattern recognition to suggest appropriate activities based on symptom severity and type.
    """

    def __init__(self):
        # Symptom-activity mapping based on medical knowledge
        self.symptom_activity_map = {
            "cramps": {
                "severe": ActivityRestriction.SEVERE,
                "moderate": ActivityRestriction.MODERATE,
                "mild": ActivityRestriction.LIGHT
            },
            "headache": {
                "severe": ActivityRestriction.SEVERE,
                "moderate": ActivityRestriction.MODERATE,
                "mild": ActivityRestriction.LIGHT
            },
            "fatigue": {
                "severe": ActivityRestriction.SEVERE,
                "moderate": ActivityRestriction.MODERATE,
                "mild": ActivityRestriction.NONE
            },
            "nausea": {
                "severe": ActivityRestriction.SEVERE,
                "moderate": ActivityRestriction.MODERATE,
                "mild": ActivityRestriction.LIGHT
            },
            "back_pain": {
                "severe": ActivityRestriction.SEVERE,
                "moderate": ActivityRestriction.MODERATE,
                "mild": ActivityRestriction.LIGHT
            },
            "bloating": {
                "severe": ActivityRestriction.MODERATE,
                "moderate": ActivityRestriction.LIGHT,
                "mild": ActivityRestriction.NONE
            },
            "mood_swings": {
                "severe": ActivityRestriction.MODERATE,
                "moderate": ActivityRestriction.LIGHT,
                "mild": ActivityRestriction.NONE
            },
            "insomnia": {
                "severe": ActivityRestriction.MODERATE,
                "moderate": ActivityRestriction.LIGHT,
                "mild": ActivityRestriction.NONE
            }
        }

        # Activity suggestions by restriction level
        self.activity_suggestions = {
            ActivityRestriction.NONE: [
                {
                    "activity_type": "Brisk Walking",
                    "duration_minutes": 30,
                    "intensity_level": "moderate",
                    "benefits": "Boosts endorphins and improves mood",
                    "precautions": ["Stay hydrated", "Wear comfortable shoes"]
                },
                {
                    "activity_type": "Strength Training",
                    "duration_minutes": 25,
                    "intensity_level": "moderate",
                    "benefits": "Builds muscle and bone density",
                    "precautions": ["Warm up properly", "Use correct form"]
                },
                {
                    "activity_type": "Yoga Flow",
                    "duration_minutes": 30,
                    "intensity_level": "moderate",
                    "benefits": "Improves flexibility and mental clarity",
                    "precautions": ["Listen to your body", "Modify poses as needed"]
                }
            ],
            ActivityRestriction.LIGHT: [
                {
                    "activity_type": "Gentle Walking",
                    "duration_minutes": 20,
                    "intensity_level": "light",
                    "benefits": "Light cardio without strain",
                    "precautions": ["Keep pace comfortable", "Take breaks as needed"]
                },
                {
                    "activity_type": "Stretching",
                    "duration_minutes": 15,
                    "intensity_level": "light",
                    "benefits": "Improves circulation and reduces tension",
                    "precautions": ["Move slowly", "Breathe deeply"]
                },
                {
                    "activity_type": "Chair Yoga",
                    "duration_minutes": 20,
                    "intensity_level": "light",
                    "benefits": "Gentle movement for all fitness levels",
                    "precautions": ["Stay seated if needed", "Focus on breathing"]
                }
            ],
            ActivityRestriction.MODERATE: [
                {
                    "activity_type": "Light Yoga",
                    "duration_minutes": 15,
                    "intensity_level": "light",
                    "benefits": "Promotes relaxation and gentle stretching",
                    "precautions": ["Choose restorative poses", "Use props for support"]
                },
                {
                    "activity_type": "Deep Breathing Exercises",
                    "duration_minutes": 10,
                    "intensity_level": "very_light",
                    "benefits": "Reduces stress and improves oxygen flow",
                    "precautions": ["Breathe slowly", "Focus on relaxation"]
                },
                {
                    "activity_type": "Gentle Swimming",
                    "duration_minutes": 15,
                    "intensity_level": "light",
                    "benefits": "Low-impact full body workout",
                    "precautions": ["Take it slow", "Stay comfortable"]
                }
            ],
            ActivityRestriction.SEVERE: [
                {
                    "activity_type": "Rest and Recovery",
                    "duration_minutes": 0,
                    "intensity_level": "rest",
                    "benefits": "Allows body to heal and recover",
                    "precautions": ["Rest completely", "Stay hydrated", "Use heat/cold therapy"]
                },
                {
                    "activity_type": "Light Meditation",
                    "duration_minutes": 10,
                    "intensity_level": "very_light",
                    "benefits": "Promotes mental relaxation and stress relief",
                    "precautions": ["Find a quiet space", "Focus on breathing"]
                },
                {
                    "activity_type": "Gentle Breathing",
                    "duration_minutes": 5,
                    "intensity_level": "very_light",
                    "benefits": "Improves oxygen flow and reduces pain perception",
                    "precautions": ["Breathe deeply", "Stay comfortable"]
                }
            ]
        }

    def analyze_symptoms_for_activity(
        self,
        symptoms: List[SymptomData],
        cycle_phase: Optional[str] = None,
        days_lookback: int = 7
    ) -> Dict:
        """
        Analyze recent symptoms and provide activity recommendations.

        Args:
            symptoms: List of recent symptom entries
            cycle_phase: Current menstrual cycle phase
            days_lookback: Number of days to analyze

        Returns:
            Dict containing activity recommendations and restrictions
        """
        if not symptoms:
            return self._default_recommendations(cycle_phase)

        # Filter recent symptoms
        cutoff_date = date.today() - timedelta(days=days_lookback)
        recent_symptoms = [s for s in symptoms if s.date >= cutoff_date]

        if not recent_symptoms:
            return self._default_recommendations(cycle_phase)

        # Analyze symptom patterns
        symptom_analysis = self._analyze_symptom_patterns(recent_symptoms)

        # Determine activity restrictions
        restrictions = self._calculate_activity_restrictions(symptom_analysis)

        # Generate recommendations
        recommendations = self._generate_recommendations(restrictions, cycle_phase, symptom_analysis)

        return {
            "symptom_analysis": symptom_analysis,
            "activity_restrictions": restrictions,
            "recommendations": recommendations,
            "confidence_score": self._calculate_confidence(recent_symptoms),
            "analysis_period_days": days_lookback,
            "total_symptoms_analyzed": len(recent_symptoms)
        }

    def _analyze_symptom_patterns(self, symptoms: List[SymptomData]) -> Dict:
        """Analyze patterns in symptom data."""
        if not symptoms:
            return {}

        # Calculate severity statistics
        severities = [s.severity for s in symptoms]
        avg_severity = np.mean(severities)
        max_severity = max(severities)

        # Group by symptom type
        symptom_counts = {}
        symptom_severities = {}

        for symptom in symptoms:
            symptom_type = symptom.symptom_type.lower().replace(" ", "_")
            if symptom_type not in symptom_counts:
                symptom_counts[symptom_type] = 0
                symptom_severities[symptom_type] = []

            symptom_counts[symptom_type] += 1
            symptom_severities[symptom_type].append(symptom.severity)

        # Find most problematic symptoms
        most_common = max(symptom_counts.items(), key=lambda x: x[1])
        highest_severity = max(symptom_severities.items(),
                              key=lambda x: np.mean(x[1]))

        return {
            "average_severity": round(avg_severity, 1),
            "max_severity": max_severity,
            "severity_trend": self._calculate_severity_trend(symptoms),
            "most_common_symptom": most_common[0],
            "most_common_count": most_common[1],
            "highest_severity_symptom": highest_severity[0],
            "highest_severity_avg": round(np.mean(highest_severity[1]), 1),
            "symptom_types": list(symptom_counts.keys()),
            "total_symptoms": len(symptoms)
        }

    def _calculate_severity_trend(self, symptoms: List[SymptomData]) -> str:
        """Calculate if symptoms are improving, worsening, or stable."""
        if len(symptoms) < 3:
            return "insufficient_data"

        # Sort by date
        sorted_symptoms = sorted(symptoms, key=lambda x: x.date)

        # Calculate trend using linear regression
        days = [(s.date - sorted_symptoms[0].date).days for s in sorted_symptoms]
        severities = [s.severity for s in sorted_symptoms]

        if len(days) > 1:
            # Simple trend calculation
            first_half = np.mean(severities[:len(severities)//2])
            second_half = np.mean(severities[len(severities)//2:])

            if second_half > first_half + 1:
                return "worsening"
            elif first_half > second_half + 1:
                return "improving"
            else:
                return "stable"

        return "stable"

    def _calculate_activity_restrictions(self, symptom_analysis: Dict) -> ActivityRestriction:
        """Determine activity restrictions based on symptom analysis."""
        if not symptom_analysis:
            return ActivityRestriction.NONE

        avg_severity = symptom_analysis.get("average_severity", 0)
        max_severity = symptom_analysis.get("max_severity", 0)
        highest_symptom = symptom_analysis.get("highest_severity_symptom", "")

        # Check specific symptom restrictions
        symptom_restriction = ActivityRestriction.NONE
        if highest_symptom in self.symptom_activity_map:
            severity_level = self._classify_severity(avg_severity)
            symptom_restriction = self.symptom_activity_map[highest_symptom].get(severity_level, ActivityRestriction.NONE)

        # Overall severity-based restrictions
        severity_restriction = ActivityRestriction.NONE
        if max_severity >= 8:
            severity_restriction = ActivityRestriction.SEVERE
        elif avg_severity >= 6:
            severity_restriction = ActivityRestriction.MODERATE
        elif avg_severity >= 4:
            severity_restriction = ActivityRestriction.LIGHT

        # Return the most restrictive
        return max(symptom_restriction, severity_restriction, key=lambda x: x.value)

    def _classify_severity(self, severity_score: float) -> str:
        """Classify severity score into categories."""
        if severity_score >= 7:
            return "severe"
        elif severity_score >= 4:
            return "moderate"
        else:
            return "mild"

    def _generate_recommendations(
        self,
        restriction: ActivityRestriction,
        cycle_phase: Optional[str],
        symptom_analysis: Dict
    ) -> List[ActivityRecommendation]:
        """Generate activity recommendations based on restrictions and context."""
        base_suggestions = self.activity_suggestions.get(restriction, [])

        recommendations = []
        for suggestion in base_suggestions:
            # Adjust based on cycle phase
            adjusted_suggestion = self._adjust_for_cycle_phase(suggestion, cycle_phase)

            # Add symptom-specific precautions
            precautions = adjusted_suggestion["precautions"].copy()
            if symptom_analysis:
                symptom_specific = self._get_symptom_specific_precautions(
                    symptom_analysis.get("highest_severity_symptom", ""),
                    restriction
                )
                precautions.extend(symptom_specific)

            recommendation = ActivityRecommendation(
                activity_type=adjusted_suggestion["activity_type"],
                duration_minutes=adjusted_suggestion["duration_minutes"],
                intensity_level=adjusted_suggestion["intensity_level"],
                restrictions=[r.value for r in [restriction] if r != ActivityRestriction.NONE],
                benefits=adjusted_suggestion["benefits"],
                precautions=list(set(precautions)),  # Remove duplicates
                confidence_score=self._calculate_recommendation_confidence(
                    restriction, cycle_phase, symptom_analysis
                )
            )
            recommendations.append(recommendation)

        return recommendations

    def _adjust_for_cycle_phase(self, suggestion: Dict, cycle_phase: Optional[str]) -> Dict:
        """Adjust activity suggestion based on menstrual cycle phase."""
        adjusted = suggestion.copy()

        if cycle_phase == "menstrual":
            # Reduce intensity during menstruation
            if adjusted["intensity_level"] == "moderate":
                adjusted["intensity_level"] = "light"
                adjusted["duration_minutes"] = max(10, adjusted["duration_minutes"] - 10)
        elif cycle_phase == "ovulation":
            # Can increase slightly during ovulation
            if adjusted["intensity_level"] == "light":
                adjusted["duration_minutes"] = min(45, adjusted["duration_minutes"] + 5)
        elif cycle_phase == "luteal":
            # Be cautious in luteal phase
            adjusted["precautions"].append("Monitor for PMS symptoms")

        return adjusted

    def _get_symptom_specific_precautions(self, symptom_type: str, restriction: ActivityRestriction) -> List[str]:
        """Get symptom-specific precautions."""
        precautions = []

        if symptom_type == "cramps":
            precautions.extend(["Apply heat if needed", "Try gentle movements"])
        elif symptom_type == "headache":
            precautions.extend(["Stay in cool environment", "Consider hydration"])
        elif symptom_type == "fatigue":
            precautions.extend(["Rest if needed", "Keep sessions short"])
        elif symptom_type == "nausea":
            precautions.extend(["Avoid sudden movements", "Breathe deeply"])
        elif symptom_type == "back_pain":
            precautions.extend(["Maintain good posture", "Stop if pain increases"])

        return precautions

    def _calculate_recommendation_confidence(
        self,
        restriction: ActivityRestriction,
        cycle_phase: Optional[str],
        symptom_analysis: Dict
    ) -> float:
        """Calculate confidence score for recommendations."""
        base_confidence = 0.7

        # Higher confidence with more symptom data
        if symptom_analysis and symptom_analysis.get("total_symptoms", 0) >= 3:
            base_confidence += 0.1

        # Higher confidence with cycle phase context
        if cycle_phase:
            base_confidence += 0.1

        # Lower confidence for severe restrictions
        if restriction == ActivityRestriction.SEVERE:
            base_confidence -= 0.2

        return min(0.95, max(0.5, base_confidence))

    def _calculate_confidence(self, symptoms: List[SymptomData]) -> float:
        """Calculate overall confidence in the analysis."""
        if not symptoms:
            return 0.0

        # Base confidence on data quantity and recency
        confidence = min(0.9, len(symptoms) * 0.1)

        # Boost for recent symptoms
        recent_count = sum(1 for s in symptoms
                          if (date.today() - s.date).days <= 3)
        if recent_count >= 2:
            confidence += 0.1

        return min(0.95, confidence)

    def _default_recommendations(self, cycle_phase: Optional[str]) -> Dict:
        """Return default recommendations when no symptoms data available."""
        return {
            "symptom_analysis": {
                "average_severity": 0,
                "max_severity": 0,
                "severity_trend": "no_data",
                "total_symptoms": 0
            },
            "activity_restrictions": ActivityRestriction.NONE,
            "recommendations": self._generate_recommendations(
                ActivityRestriction.NONE, cycle_phase, {}
            ),
            "confidence_score": 0.5,
            "analysis_period_days": 7,
            "total_symptoms_analyzed": 0
        }