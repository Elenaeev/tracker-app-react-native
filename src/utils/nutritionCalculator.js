
export default function calculateTargets(user) {
  const {
    age,
    height,
    weight,
    gender,
    goal,
  } = user;

  let activityLevel = user.activityLevel ?? user.activity_level

  // 1. Validate user data
  if (age <= 0 || height <= 0 || weight <= 0) {
    throw new Error('Age, height, and weight must be positive.');
  }

  if (goal < -0.5 || goal > 0.5) {
    throw new Error('Goal must be between -0.5 and 0.5.');
  }

  if (activityLevel < 1.2 || activityLevel > 1.9) {
    throw new Error('Activity level must be between 1.2 and 1.9.');
  }

  //Calculate BMR using Mifflin-St Jeor
  let bmr;

  switch (gender.toLowerCase()) {
    case 'male':
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
      break;

    case 'female':
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
      break;

    default:
      throw new Error("Gender must be 'Male' or 'Female'.");
  }

  //Calculate TDEE
  const tdee = bmr * activityLevel;

  //Apply goal
  const calories = tdee * (1 + goal);

  //Calculate daily macros
  const protein = Math.round((calories * 0.25) / 4);
  const carbs = Math.round((calories * 0.45) / 4);
  const fat = Math.round((calories * 0.30) / 9);

  return {
    calories: Math.round(calories),
    protein,
    carbs,
    fat,
  };
}
