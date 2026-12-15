// Al Kissan Foods: personal 7-day diet plan, made by rules from the customer's details.
// Prepared by "Dr. Saira", Al Kissan's AI Nutritionist (the PDF says clearly that it is AI-made).
// Plain food guidance only: it never changes medicines and always sends medical questions to the doctor.

const ACT = { 1.2: "Little or no exercise", 1.375: "Light (1-3 days a week)", 1.55: "Moderate (3-5 days a week)", 1.725: "Very active (6-7 days)" };
const GOAL = {
  sugar: "Sugar / Diabetes control",
  lose: "Weight loss",
  gain: "Healthy weight gain",
  gluten: "Gluten-free living",
  bp: "Blood pressure control",
  chol: "Cholesterol & heart care",
  thyroid: "Thyroid care",
  maintain: "Stay healthy",
};

function bmiCat(b) {
  if (b < 18.5) return "Underweight";
  if (b < 23) return "Healthy";
  if (b < 27.5) return "Overweight";
  return "Obese";
}

const pick = (arr, i) => arr[i % arr.length];
const round50 = (n) => Math.round(n / 50) * 50;

export function buildPlan(input) {
  const age = Math.max(5, Math.min(100, Number(input.age) || 30));
  const male = String(input.gender).toLowerCase() === "male";
  const h = Math.max(100, Math.min(230, Number(input.heightCm) || 160));
  const w = Math.max(20, Math.min(250, Number(input.weight) || 65));
  const act = [1.2, 1.375, 1.55, 1.725].includes(Number(input.activity)) ? Number(input.activity) : 1.2;
  const goal = GOAL[input.goal] ? input.goal : "maintain";
  const cond = Array.isArray(input.conditions) ? input.conditions.map(String) : [];
  const has = (c) => cond.some((x) => x.toLowerCase().includes(c));

  const sugar = goal === "sugar" || has("diabet") || has("sugar");
  const bp = goal === "bp" || has("blood pressure");
  const chol = goal === "chol" || has("cholesterol");
  const thyroid = goal === "thyroid" || has("thyroid");
  const gluten = goal === "gluten" || has("gluten");
  const preg = has("pregnan") || has("feeding");
  const child = age < 18;

  const bmi = w / (h / 100) ** 2;
  const cat = bmiCat(bmi);
  const bmr = 10 * w + 6.25 * h - 5 * age + (male ? 5 : -161);
  const tdee = bmr * act;

  // calorie target
  let target = tdee;
  let why = "to keep your present weight steady";
  const wantsLoss = goal === "lose" || ((sugar || bp || chol || thyroid || gluten || goal === "maintain") && bmi >= 23);
  if (preg) {
    target = tdee + (has("feeding") ? 400 : 300);
    why = "for pregnancy / breastfeeding (no dieting in this time)";
  } else if (child) {
    target = tdee;
    why = "for healthy growth (no dieting for children)";
  } else if (goal === "gain" || bmi < 18.5) {
    target = tdee + 350;
    why = "for slow, healthy weight gain (about 1-2 kg a month)";
  } else if (wantsLoss) {
    target = tdee - 500;
    why = "for safe weight loss (about 2-3 kg a month)";
  }
  const floor = male ? 1500 : 1200;
  target = Math.max(floor, round50(target));

  // ideal weight range by Asian BMI 18.5-22.9
  const ideal = [Math.round(18.5 * (h / 100) ** 2), Math.round(22.9 * (h / 100) ** 2)];

  const proteinG = Math.round(w * (preg ? 1.1 : goal === "gain" ? 1.2 : 1.0));
  const carbPct = sugar ? 40 : 50;
  const fatPct = 25;
  const carbsG = Math.round((target * carbPct) / 100 / 4);
  const fatG = Math.round((target * fatPct) / 100 / 9);
  const waterL = Math.min(3.5, Math.max(2, Math.round(w * 0.035 * 10) / 10));

  // flour
  const atta = gluten
    ? "Al Kissan Gluten Free Atta"
    : sugar
    ? "Al Kissan Multigrain (Sugar Free) Atta, with Al Kissan Barley Atta mixed in (3 parts Multigrain : 1 part Barley)"
    : "Al Kissan Multigrain (Sugar Free) Atta";
  const roti = gluten ? "Gluten Free roti" : sugar ? "Multigrain-Barley roti" : "Multigrain roti";

  // number of rotis per meal from the calorie target (one medium roti ~ 35-40 g atta ~ 120 kcal)
  const r = target < 1400 ? [1, 1, 1] : target < 1800 ? [1, 2, 1] : target < 2300 ? [2, 2, 1] : [2, 2, 2];
  const rt = (n) => (n === 1 ? `1 ${roti}` : `${n} ${roti}s`);

  const salt = bp ? " (very little salt)" : "";
  const oil = chol || bp || wantsLoss ? "1 tsp oil" : "1-2 tsp oil";

  const breakfasts = [
    `${rt(r[0])} + 1 boiled egg + cucumber & tomato slices + tea without sugar`,
    `Vegetable omelette (1 egg + 1 egg white, ${oil}) + ${rt(r[0])}`,
    gluten
      ? `Gluten Free roti + 1 bowl low-fat yogurt + 1 small fruit`
      : `Barley (jau) daliya cooked in low-fat milk, no sugar, with 5 almonds`,
    `${rt(r[0])} + 1 bowl low-fat yogurt + mint chutney${salt}`,
    `Besan cheela (2 small, ${oil}) with onion, tomato & green chilli + tea without sugar`,
    `${rt(r[0])} + chana (half cup, boiled)${salt} + green tea`,
    `2 boiled egg whites + ${rt(r[0])} + 1 small fruit`,
  ];
  const lunches = [
    `Masoor daal (1 bowl) + ${rt(r[1])} + big green salad`,
    `Chicken karahi, home style (${oil}, 2-3 pieces) + ${rt(r[1])} + salad`,
    `Mixed sabzi (1 bowl) + ${rt(r[1])} + raita`,
    `Lobia / safed chana curry (1 bowl) + ${rt(r[1])} + salad`,
    `Palak with chicken or paneer (1 bowl) + ${rt(r[1])}`,
    `Grilled or baked fish (1 piece) + sauteed vegetables + ${rt(r[1])}`,
    `Moong daal (1 bowl) + ${rt(r[1])} + kachumber salad`,
  ];
  const dinners = [
    `Grilled chicken (1 piece) + lauki / tori sabzi + ${rt(r[2])}`,
    `Vegetable soup (1 bowl) + chicken tikka (2-3 pieces, no oil) + ${rt(r[2])}`,
    `Bhindi or tinda sabzi (1 bowl) + ${rt(r[2])} + salad`,
    `Daal (1 bowl) + ${rt(r[2])} + cucumber raita`,
    `Chicken shorba with vegetables (1 bowl) + ${rt(r[2])}`,
    `Shami kabab (2, tawa, ${oil}) + salad + ${rt(r[2])}`,
    `Mixed vegetable & chicken stir-fry (1 bowl) + ${rt(r[2])}`,
  ];
  const fruit = sugar ? "1 small low-sugar fruit (guava, apple, pear or orange)" : "1 fruit (guava, apple, pear, orange or papaya)";
  const snacksAM = [fruit, "Roasted chana (a small handful)", "1 cup low-fat yogurt", fruit, "8-10 almonds or 2 walnuts", fruit, "Cucumber & carrot sticks"];
  const snacksPM = ["Green tea + roasted chana (small handful)", "Tea without sugar + 2 small homemade Multigrain biscuits (no sugar)", "Lassi without sugar (1 glass)" + salt, "Green tea + 5 almonds", "Fruit chaat without sugar or chaat masala" + (bp ? " (no salt)" : ""), "1 cup low-fat yogurt with cucumber", "Sprouted moong chaat (half cup)"];
  if (gluten) snacksPM[1] = "Tea without sugar + roasted makhana (small bowl)";
  if (goal === "gain" || bmi < 18.5) {
    snacksAM.forEach((_, i) => (snacksAM[i] += " + 1 glass milk"));
    snacksPM.forEach((_, i) => (snacksPM[i] += " + a handful of mixed nuts"));
  }
  const bed = goal === "gain" ? "1 glass warm milk with 1 tsp peanut butter or dates" : sugar ? "1 cup warm low-fat milk without sugar (if hungry)" : "1 cup warm low-fat milk or herbal tea (if hungry)";

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d, i) => ({
    day: d,
    meals: [
      ["Breakfast (8-9 AM)", pick(breakfasts, i)],
      ["Mid-morning (11 AM)", pick(snacksAM, i)],
      ["Lunch (1-2 PM)", pick(lunches, i)],
      ["Evening (5 PM)", pick(snacksPM, i)],
      ["Dinner (7-8 PM)", pick(dinners, i)],
      ["Bedtime", bed],
    ],
  }));

  // eat more / avoid
  const eat = [
    `${atta} for every roti`,
    "Vegetables at every lunch and dinner (half the plate)",
    "Daal, chana, lobia, eggs, chicken and fish for protein",
    "Low-fat milk and yogurt",
    `Water: about ${waterL} litres a day`,
  ];
  const avoid = ["Sugar, sweets, mithai, cold drinks and packed juices", "Maida items: naan, white bread, bakery biscuits, cakes", "Fried food: samosa, pakora, puri, paratha in ghee", "Late-night heavy meals"];
  const tips = [];

  if (sugar) {
    eat.push("Barley (jau) atta mixed in roti; cinnamon (daar cheeni) in tea");
    avoid.push("White rice in large amounts; if you eat rice, keep to half a cup with daal and salad");
    avoid.push("Mango, banana, grapes, chikoo and dates in large amounts");
    tips.push("Eat at fixed times and do not skip meals, so your sugar does not drop or jump.");
    tips.push("Check your sugar as your doctor advises. Never stop or change diabetes medicine or insulin on your own.");
    tips.push("A 20-30 minute walk after dinner helps control sugar.");
  }
  if (bp) {
    avoid.push("Extra salt, achaar, papad, namkeen, ketchup, packed and fast food");
    eat.push("Potassium-rich foods: banana (if sugar allows), oranges, spinach, tomatoes, daal");
    tips.push("Keep salt under 1 teaspoon a day in all your food together. Use lemon, herbs and spices for taste.");
    tips.push("Take your BP medicine on time as your doctor prescribed.");
  }
  if (chol) {
    avoid.push("Ghee, butter, cream, red meat fat, organ meat (kaleji, magaz) and egg yolks more than 3 a week");
    eat.push("Healthy oils in small amounts (olive, canola), flaxseed, walnuts, fish");
    tips.push("Cook with measured oil: 1 teaspoon per person per meal.");
  }
  if (thyroid) {
    tips.push("If you take thyroid tablets, take them with water on an empty stomach, 30-60 minutes before breakfast, and keep milk, calcium and iron tablets at least 4 hours away from them.");
    tips.push("Use iodized salt (in small amounts). Cabbage, cauliflower and broccoli are fine when cooked.");
  }
  if (gluten) {
    avoid.push("Wheat, barley (jau), suji, maida, regular atta, bread, biscuits, and any food with hidden wheat (some sauces and soups)");
    tips.push("Use a separate tawa, chakla-belan and flour container for Gluten Free atta to avoid mixing with wheat.");
    tips.push("Gluten Free dough is softer: knead with lukewarm water, rest it 15 minutes, and roll between two plastic sheets.");
  }
  if (goal === "gain" || bmi < 18.5) {
    tips.push("Eat every 3 hours; add milk, nuts, peanut butter, eggs and daal to reach your calories.");
    tips.push("Light strength exercise 3 days a week helps you gain muscle, not just fat.");
  }
  if (wantsLoss && !preg && !child) {
    tips.push("Walk at least 30-40 minutes a day (7,000-10,000 steps).");
    tips.push("Fill half the plate with salad and vegetables before eating roti.");
  }
  if (preg) {
    tips.push("During pregnancy and breastfeeding, never diet to lose weight. Eat 3 meals and 2-3 snacks a day.");
    tips.push("Take the vitamins (folic acid, iron, calcium) your gynaecologist prescribes, and follow her advice first.");
    avoid.push("Raw or half-cooked eggs and meat, unpasteurised milk");
  }
  if (child) tips.push("For children, this plan is a guide for healthy food only. Do not restrict calories without a child specialist.");
  tips.push(`Knead ${gluten ? "Gluten Free" : "Al Kissan"} atta with lukewarm water and rest the dough 15-20 minutes for soft rotis.`);
  tips.push("Sleep 7-8 hours. Weigh yourself once a week, same day and time.");

  const followUp = "Follow this plan for 4 weeks, then send your new weight on WhatsApp 0300-4809083 to update your plan.";

  return {
    v: 1,
    made: new Date().toISOString(),
    person: { name: String(input.name || "").slice(0, 80), age, gender: male ? "Male" : "Female", heightCm: Math.round(h), weight: w },
    goal: GOAL[goal],
    conditions: cond,
    activity: ACT[act],
    stats: { bmi: Math.round(bmi * 10) / 10, cat, bmr: Math.round(bmr), tdee: Math.round(tdee), target, why, ideal, proteinG, carbsG, fatG, waterL },
    atta,
    days,
    eat,
    avoid,
    tips,
    followUp,
    notes: String(input.notes || "").slice(0, 300),
  };
}
