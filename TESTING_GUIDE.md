# 🧪 Testing Guide - Calorie Update Feature

## How to Test the New Calorie Tracking

### Quick Start
1. **Start the development server**
   ```bash
   cd frontend
   npm run dev
   ```
   Then open `http://localhost:5173` in your browser

2. **Navigate to Activity Page**
   - Click on the **Activity** tab in the sidebar

3. **Test Adding Food**

---

## Test Case 1: Text Search Input

### Steps:
1. In the **🍎 Food Intake** section at the top, find the search bar
2. Type a food name (e.g., "Apple", "Chicken", "Rice")
3. Select a food from the dropdown suggestions
4. Click the **Add** button

### Expected Results:
- ✅ Food appears in the list below with calories
- ✅ **🍎 Calories Consumed** card updates instantly
  - Number increases by the food's calories
  - Progress bar fills further toward the target
- ✅ **🎯 Net Calories** card updates
  - Shows new balance (consumed - burned)
- ✅ **🔥 Calories Burned** progress bar adjusts
  - Bar recalculates relative to new consumed total
- ✅ **Exercise Recommendations** section updates
  - Shows different exercises based on new calorie total
  - Takes cycle phase into account

---

## Test Case 2: Manual Entry Input

### Steps:
1. In the **🍎 Food Intake** section, click the **Manual Entry** tab
2. Enter:
   - Food Name: "Pasta Dinner"
   - Calories: 600
   - Portion: "1 bowl"
3. Click **Add Entry**

### Expected Results:
- ✅ Same as Test Case 1 - food added and all displays update

---

## Test Case 3: Multiple Foods

### Steps:
1. Add 3-4 different foods one by one
   - Food 1: Apple (95 cal)
   - Food 2: Chicken Salad (350 cal)
   - Food 3: Orange Juice (120 cal)
   - Food 4: Granola Bar (150 cal)

### Expected Results:
- ✅ Each time you add food, the totals update
- ✅ Total consumed: 95 + 350 + 120 + 150 = **715 calories**
- ✅ Progress bar fills progressively
- ✅ If target is 2000, bar shows ~36% filled
- ✅ Net calories updates each time

---

## Test Case 4: Delete Food

### Steps:
1. Add at least 2 foods
2. Click the **trash icon** (🗑️) on one of the food entries
3. Confirm deletion if prompted

### Expected Results:
- ✅ Food disappears from the list
- ✅ **🍎 Calories Consumed** decreases
- ✅ **🎯 Net Calories** recalculates
- ✅ **🔥 Calories Burned** progress bar adjusts
- ✅ **Exercise Recommendations** update
- ✅ All displays reflect the new total

---

## Test Case 5: Zero Calorie State

### Steps:
1. Start with foods added (e.g., 500 cal total)
2. Delete all foods one by one

### Expected Results:
- ✅ At each step, total decreases
- ✅ When all foods deleted, **🍎 Consumed** shows 0
- ✅ Progress bar empties
- ✅ Net calories shows negative (burned - consumed)
- ✅ Exercise Recommendations show rest-friendly exercises
- ✅ The "No foods added yet" message appears

---

## Test Case 6: Calorie Balance

### Scenario A: Under-Eating (< 1200 cal)
### Steps:
1. Add only light foods totaling < 1200 cal
   - Example: Apple (95) + Orange Juice (120) = 215 cal
2. Check Exercise Recommendations

### Expected Results:
- ✅ **🍎 Consumed** shows low number
- ✅ **⚠️ Low Calorie Intake warning** appears in Exercise Recommendations
- ✅ Only very light exercises recommended:
  - Neck stretches
  - Deep breathing
  - Light walking
- ✅ Message: "Low calorie intake. Rest is recommended."

---

### Scenario B: Moderate Eating (1200-2000 cal)
### Steps:
1. Add foods totaling 1200-2000 cal
   - Example: Breakfast (400) + Lunch (600) + Snack (200) = 1200 cal
2. Check Exercise Recommendations

### Expected Results:
- ✅ **🍎 Consumed** shows moderate number
- ✅ Progress bar shows ~60% filled (for 2000 target)
- ✅ Moderate exercises recommended
- ✅ Message matches your cycle phase
- ✅ Combination of light and moderate intensity exercises

---

### Scenario C: High Eating (> 2000 cal)
### Steps:
1. Add foods totaling > 2000 cal
   - Example: Three meals (700 + 800 + 600) = 2100 cal
2. Check Exercise Recommendations

### Expected Results:
- ✅ **🍎 Consumed** shows high number
- ✅ Progress bar fills beyond 100%
- ✅ **🎯 Net Calories** shows positive number (if burned less)
- ✅ More exercises recommended
- ✅ Can include more intense exercises based on cycle
- ✅ Message may suggest activity to balance

---

## Test Case 7: Cycle Phase Effect

### Steps:
1. Add same foods on different days of your cycle
   - Check what cycle phase is shown
2. Observe Exercise Recommendations

### Expected Results:
- ✅ Exercise recommendations change based on cycle phase
- ✅ **Menstrual (🌙)**: Light exercises only
- ✅ **Follicular (🌱)**: Moderate exercises
- ✅ **Ovulation (🌟)**: Intense exercises
- ✅ **Luteal (🌻)**: Light to moderate exercises
- ✅ Message changes for each phase

---

## Test Case 8: Page Refresh

### Steps:
1. Add foods (e.g., 500 cal total)
2. See displays update
3. Refresh the page (F5 or Ctrl+R)

### Expected Results:
- ✅ **🍎 Consumed** resets to API baseline
  - Local additions cleared
  - This is expected behavior (local state lost)
- ✅ Reload to persist: Use a database/API to save foods
- ✅ Food section shows "No foods added yet" again
- ✅ All calorie displays show original API values

---

## Test Case 9: Tab Switching

### Steps:
1. Add foods in **Activity** tab (e.g., 300 cal)
2. Click **Movement** tab
3. Return to **Activity** tab

### Expected Results:
- ✅ Your added foods remain (local state persists)
- ✅ Calorie totals are still updated
- ✅ All displays show your additions
- ✅ Exercise Recommendations still reflect your intake

---

## Test Case 10: Very Large Numbers

### Steps:
1. Add multiple high-calorie items
   - 5000+ total calories
2. Check displays

### Expected Results:
- ✅ All displays handle large numbers
- ✅ Progress bar caps at reasonable maximum (often 100%)
- ✅ Net calories calculation correct (may show large positive number)
- ✅ No display overflow or bugs
- ✅ Exercise Recommendations still render properly

---

## Debugging Checklist

If something doesn't work:

- [ ] Check browser console (F12) for errors
- [ ] Verify API is running (backend should be active)
- [ ] Check that FoodSection component is being rendered
- [ ] Look for calorie values in network requests
- [ ] Verify localAddedCalories state updates in React DevTools

---

## What Should Always Work

✅ **Real-time Updates**
- No page refresh needed
- Instant calorie display updates

✅ **Accurate Math**
- Totals calculated correctly
- Progress bars show correct percentages
- Net calories correctly computed

✅ **Multiple Methods**
- Text search works
- Manual entry works
- Camera detection works (if backend supports)

✅ **Remove Functionality**
- Deleting foods decreases totals
- All displays update

✅ **Exercise Sync**
- Recommendations change with calories
- Cycle phase is considered

---

## Common Issues & Solutions

### Issue: Calories don't update
**Solution:**
- Check if FoodSection is rendering
- Verify calories are calculated for each food
- Check browser console for errors

### Issue: Progress bar doesn't fill
**Solution:**
- Verify math: `consumed / target * 100`
- Check if target calories are set (default 2000)
- Look at actual numbers displayed

### Issue: Exercise Recommendations don't change
**Solution:**
- Verify cycle phase data is available
- Check if ExerciseRecommendations receives updated prop
- Verify calorie thresholds in the component

### Issue: Numbers very large
**Solution:**
- This is OK - system should handle it
- Math should still be correct
- Check for display overflow with CSS

---

## Success Criteria

All of these should be true for the feature to be working correctly:

- ✅ Food added → Consumed calories increase
- ✅ Multiple foods → Totals accumulate
- ✅ Food deleted → Consumed calories decrease
- ✅ Progress bars → Update with calorie changes
- ✅ Net calories → Correctly calculated (consumed - burned)
- ✅ Exercise Recommendations → Change based on calories
- ✅ Cycle phase → Considered in recommendations
- ✅ All displays → Update without page refresh
- ✅ Numbers → Display correctly (no overflow/bugs)
- ✅ Build → No errors or warnings

---

## Ready to Test!

Your calorie tracking feature is complete and ready. Follow the test cases above to verify everything works as expected! 🎉
