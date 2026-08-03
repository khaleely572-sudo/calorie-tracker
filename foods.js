/* ============================
   Built-in food database
   Per 100g unless noted; (s) = per standard serving
   kcal / protein / carbs / fat
   ============================ */
const FOODS = [
  // --- Fruits ---
  { id: 'avocado',       name: 'Avocado',                cat: 'Fruit',  emoji: '🥑', kcal: 160, p: 2,   c: 9,   f: 15 },
  { id: 'banana',        name: 'Banana',                 cat: 'Fruit',  emoji: '🍌', kcal: 89,  p: 1.1, c: 23,  f: 0.3 },
  { id: 'apple',         name: 'Apple',                  cat: 'Fruit',  emoji: '🍎', kcal: 52,  p: 0.3, c: 14,  f: 0.2 },
  { id: 'orange',        name: 'Orange',                 cat: 'Fruit',  emoji: '🍊', kcal: 47,  p: 0.9, c: 12,  f: 0.1 },
  { id: 'strawberries',  name: 'Strawberries',           cat: 'Fruit',  emoji: '🍓', kcal: 32,  p: 0.7, c: 7.7, f: 0.3 },
  { id: 'blueberries',   name: 'Blueberries',            cat: 'Fruit',  emoji: '🫐', kcal: 57,  p: 0.7, c: 14,  f: 0.3 },
  { id: 'grapes',        name: 'Grapes',                 cat: 'Fruit',  emoji: '🍇', kcal: 69,  p: 0.7, c: 18,  f: 0.2 },
  { id: 'watermelon',    name: 'Watermelon',             cat: 'Fruit',  emoji: '🍉', kcal: 30,  p: 0.6, c: 8,   f: 0.2 },
  { id: 'mango',         name: 'Mango',                  cat: 'Fruit',  emoji: '🥭', kcal: 60,  p: 0.8, c: 15,  f: 0.4 },
  { id: 'pineapple',     name: 'Pineapple',              cat: 'Fruit',  emoji: '🍍', kcal: 50,  p: 0.5, c: 13,  f: 0.1 },
  { id: 'pear',          name: 'Pear',                   cat: 'Fruit',  emoji: '🍐', kcal: 57,  p: 0.4, c: 15,  f: 0.1 },
  { id: 'peach',         name: 'Peach',                  cat: 'Fruit',  emoji: '🍑', kcal: 39,  p: 0.9, c: 10,  f: 0.3 },
  { id: 'lemon',         name: 'Lemon',                  cat: 'Fruit',  emoji: '🍋', kcal: 29,  p: 1.1, c: 9,   f: 0.3 },
  { id: 'kiwi',          name: 'Kiwi',                   cat: 'Fruit',  emoji: '🥝', kcal: 61,  p: 1.1, c: 15,  f: 0.5 },
  { id: 'raspberries',   name: 'Raspberries',            cat: 'Fruit',  emoji: '🍇', kcal: 52,  p: 1.2, c: 12,  f: 0.7 },

  // --- Veggies ---
  { id: 'broccoli',      name: 'Broccoli',               cat: 'Veg',    emoji: '🥦', kcal: 34,  p: 2.8, c: 7,   f: 0.4 },
  { id: 'spinach',       name: 'Spinach',                cat: 'Veg',    emoji: '🥬', kcal: 23,  p: 2.9, c: 3.6, f: 0.4 },
  { id: 'kale',          name: 'Kale',                   cat: 'Veg',    emoji: '🥬', kcal: 49,  p: 4.3, c: 9,   f: 0.9 },
  { id: 'carrot',        name: 'Carrot',                 cat: 'Veg',    emoji: '🥕', kcal: 41,  p: 0.9, c: 10,  f: 0.2 },
  { id: 'cucumber',      name: 'Cucumber',               cat: 'Veg',    emoji: '🥒', kcal: 16,  p: 0.7, c: 4,   f: 0.1 },
  { id: 'tomato',        name: 'Tomato',                 cat: 'Veg',    emoji: '🍅', kcal: 18,  p: 0.9, c: 3.9, f: 0.2 },
  { id: 'bellpepper',    name: 'Bell pepper',            cat: 'Veg',    emoji: '🫑', kcal: 31,  p: 1,   c: 6,   f: 0.3 },
  { id: 'sweetpotato',   name: 'Sweet potato',           cat: 'Veg',    emoji: '🍠', kcal: 86,  p: 1.6, c: 20,  f: 0.1 },
  { id: 'potato',        name: 'Potato (baked)',         cat: 'Veg',    emoji: '🥔', kcal: 93,  p: 2.5, c: 21,  f: 0.1 },
  { id: 'mushroom',      name: 'Mushrooms',              cat: 'Veg',    emoji: '🍄', kcal: 22,  p: 3.1, c: 3.3, f: 0.3 },
  { id: 'zucchini',      name: 'Zucchini',               cat: 'Veg',    emoji: '🥒', kcal: 17,  p: 1.2, c: 3.1, f: 0.3 },
  { id: 'cauliflower',   name: 'Cauliflower',            cat: 'Veg',    emoji: '🥦', kcal: 25,  p: 1.9, c: 5,   f: 0.3 },
  { id: 'asparagus',     name: 'Asparagus',              cat: 'Veg',    emoji: '🥬', kcal: 20,  p: 2.2, c: 3.9, f: 0.1 },
  { id: 'salad',         name: 'Mixed salad',            cat: 'Veg',    emoji: '🥗', kcal: 15,  p: 1,   c: 3,   f: 0.2 },

  // --- Proteins ---
  { id: 'chickenbreast', name: 'Chicken breast',         cat: 'Protein',emoji: '🍗', kcal: 165, p: 31,  c: 0,   f: 3.6 },
  { id: 'chickenthigh',  name: 'Chicken thigh',          cat: 'Protein',emoji: '🍗', kcal: 209, p: 26,  c: 0,   f: 11 },
  { id: 'beef',          name: 'Beef (lean)',            cat: 'Protein',emoji: '🥩', kcal: 250, p: 26,  c: 0,   f: 15 },
  { id: 'salmon',        name: 'Salmon',                 cat: 'Protein',emoji: '🐟', kcal: 208, p: 20,  c: 0,   f: 13 },
  { id: 'tuna',          name: 'Tuna (canned)',          cat: 'Protein',emoji: '🐟', kcal: 116, p: 26,  c: 0,   f: 1 },
  { id: 'shrimp',        name: 'Shrimp',                 cat: 'Protein',emoji: '🦐', kcal: 99,  p: 24,  c: 0.2, f: 0.3 },
  { id: 'egg',           name: 'Egg (large)',            cat: 'Protein',emoji: '🥚', kcal: 72,  p: 6.3, c: 0.4, f: 4.8, serving: 50 },
  { id: 'tofu',          name: 'Tofu (firm)',            cat: 'Protein',emoji: '🧊', kcal: 144, p: 17,  c: 2.8, f: 9 },
  { id: 'tempeh',        name: 'Tempeh',                 cat: 'Protein',emoji: '🌱', kcal: 192, p: 20,  c: 7.6, f: 11 },
  { id: 'lentils',       name: 'Lentils (cooked)',       cat: 'Protein',emoji: '🫘', kcal: 116, p: 9,   c: 20,  f: 0.4 },
  { id: 'chickpeas',     name: 'Chickpeas (cooked)',     cat: 'Protein',emoji: '🫘', kcal: 164, p: 8.9, c: 27,  f: 2.6 },
  { id: 'blackbeans',    name: 'Black beans (cooked)',   cat: 'Protein',emoji: '🫘', kcal: 132, p: 8.9, c: 24,  f: 0.5 },
  { id: 'edamame',       name: 'Edamame',                cat: 'Protein',emoji: '🫛', kcal: 121, p: 12,  c: 9,   f: 5 },

  // --- Grains & Starches ---
  { id: 'rice-white',    name: 'White rice (cooked)',    cat: 'Grain',  emoji: '🍚', kcal: 130, p: 2.7, c: 28,  f: 0.3 },
  { id: 'rice-brown',    name: 'Brown rice (cooked)',    cat: 'Grain',  emoji: '🍚', kcal: 123, p: 2.7, c: 26,  f: 1 },
  { id: 'oats',          name: 'Oats (dry)',             cat: 'Grain',  emoji: '🌾', kcal: 389, p: 17,  c: 66,  f: 7 },
  { id: 'quinoa',        name: 'Quinoa (cooked)',        cat: 'Grain',  emoji: '🌾', kcal: 120, p: 4.4, c: 21,  f: 1.9 },
  { id: 'pasta',         name: 'Pasta (cooked)',         cat: 'Grain',  emoji: '🍝', kcal: 158, p: 5.8, c: 31,  f: 0.9 },
  { id: 'bread-whole',   name: 'Whole grain bread',      cat: 'Grain',  emoji: '🍞', kcal: 247, p: 13,  c: 41,  f: 3.4, serving: 30 },
  { id: 'tortilla',      name: 'Flour tortilla',         cat: 'Grain',  emoji: '🫓', kcal: 304, p: 8,   c: 50,  f: 7,  serving: 50 },
  { id: 'bagel',         name: 'Bagel',                  cat: 'Grain',  emoji: '🥯', kcal: 257, p: 10,  c: 51,  f: 1.5, serving: 95 },
  { id: 'cereal',        name: 'Cereal (avg)',           cat: 'Grain',  emoji: '🥣', kcal: 379, p: 7,   c: 87,  f: 1 },
  { id: 'granola',       name: 'Granola',                cat: 'Grain',  emoji: '🥣', kcal: 471, p: 10,  c: 64,  f: 20 },

  // --- Dairy ---
  { id: 'milk-2',        name: 'Milk (2%)',              cat: 'Dairy',  emoji: '🥛', kcal: 50,  p: 3.3, c: 4.7, f: 2,    serving: 240 },
  { id: 'milk-oat',      name: 'Oat milk',               cat: 'Dairy',  emoji: '🥛', kcal: 47,  p: 1,   c: 7.5, f: 1.5,  serving: 240 },
  { id: 'yogurt-greek',  name: 'Greek yogurt (plain)',   cat: 'Dairy',  emoji: '🥣', kcal: 59,  p: 10,  c: 3.6, f: 0.4 },
  { id: 'yogurt',        name: 'Yogurt (fruit)',         cat: 'Dairy',  emoji: '🥣', kcal: 99,  p: 3.5, c: 17,  f: 1.5 },
  { id: 'cheese-cheddar',name: 'Cheddar cheese',         cat: 'Dairy',  emoji: '🧀', kcal: 403, p: 25,  c: 1.3, f: 33,   serving: 28 },
  { id: 'cheese-moz',    name: 'Mozzarella',             cat: 'Dairy',  emoji: '🧀', kcal: 280, p: 28,  c: 3,   f: 17,   serving: 28 },
  { id: 'feta',          name: 'Feta',                   cat: 'Dairy',  emoji: '🧀', kcal: 264, p: 14,  c: 4,   f: 21,   serving: 28 },
  { id: 'butter',        name: 'Butter',                 cat: 'Dairy',  emoji: '🧈', kcal: 717, p: 0.9, c: 0.1, f: 81,   serving: 14 },

  // --- Fats & Nuts ---
  { id: 'oliveoil',      name: 'Olive oil',              cat: 'Fat',    emoji: '🫒', kcal: 884, p: 0,   c: 0,   f: 100 },
  { id: 'almonds',       name: 'Almonds',                cat: 'Fat',    emoji: '🥜', kcal: 579, p: 21,  c: 22,  f: 50 },
  { id: 'walnuts',       name: 'Walnuts',                cat: 'Fat',    emoji: '🥜', kcal: 654, p: 15,  c: 14,  f: 65 },
  { id: 'peanutbutter',  name: 'Peanut butter',          cat: 'Fat',    emoji: '🥜', kcal: 588, p: 25,  c: 20,  f: 50,   serving: 32 },
  { id: 'chia',          name: 'Chia seeds',             cat: 'Fat',    emoji: '🌱', kcal: 486, p: 17,  c: 42,  f: 31 },
  { id: 'hummus',        name: 'Hummus',                 cat: 'Fat',    emoji: '🫛', kcal: 166, p: 8,   c: 14,  f: 10,   serving: 60 },

  // --- Snacks / Sweets ---
  { id: 'chocolate-dk',  name: 'Dark chocolate (70%)',   cat: 'Snack',  emoji: '🍫', kcal: 598, p: 8,   c: 46,  f: 43,   serving: 30 },
  { id: 'cookie',        name: 'Chocolate chip cookie',  cat: 'Snack',  emoji: '🍪', kcal: 488, p: 5.5, c: 65,  f: 23,   serving: 25 },
  { id: 'chips',         name: 'Potato chips',           cat: 'Snack',  emoji: '🥔', kcal: 536, p: 7,   c: 53,  f: 35,   serving: 28 },
  { id: 'popcorn',       name: 'Popcorn (air-popped)',   cat: 'Snack',  emoji: '🍿', kcal: 387, p: 13,  c: 78,  f: 4.5 },
  { id: 'icecream',      name: 'Ice cream (vanilla)',    cat: 'Snack',  emoji: '🍦', kcal: 207, p: 3.5, c: 24,  f: 11,   serving: 100 },
  { id: 'donut',         name: 'Glazed donut',           cat: 'Snack',  emoji: '🍩', kcal: 421, p: 5,   c: 51,  f: 23,   serving: 60 },

  // --- Drinks ---
  { id: 'coffee-black',  name: 'Coffee (black)',         cat: 'Drink',  emoji: '☕', kcal: 2,   p: 0.3, c: 0,   f: 0,    serving: 240 },
  { id: 'latte',         name: 'Latte (whole milk)',     cat: 'Drink',  emoji: '🥛', kcal: 56,  p: 2.8, c: 5,   f: 2.8,  serving: 350 },
  { id: 'cappuccino',    name: 'Cappuccino',             cat: 'Drink',  emoji: '☕', kcal: 40,  p: 2.4, c: 3.7, f: 2,    serving: 180 },
  { id: 'orangejuice',   name: 'Orange juice',           cat: 'Drink',  emoji: '🧃', kcal: 45,  p: 0.7, c: 10,  f: 0.2,  serving: 240 },
  { id: 'soda',          name: 'Cola',                   cat: 'Drink',  emoji: '🥤', kcal: 42,  p: 0,   c: 11,  f: 0,    serving: 330 },
  { id: 'beer',          name: 'Beer (lager)',           cat: 'Drink',  emoji: '🍺', kcal: 43,  p: 0.5, c: 3.6, f: 0,    serving: 355 },
  { id: 'wine',          name: 'Wine (red)',             cat: 'Drink',  emoji: '🍷', kcal: 85,  p: 0.1, c: 2.6, f: 0,    serving: 150 },
  { id: 'tea',           name: 'Tea (unsweetened)',      cat: 'Drink',  emoji: '🍵', kcal: 1,   p: 0,   c: 0.3, f: 0,    serving: 240 },
  { id: 'smoothie',      name: 'Fruit smoothie',         cat: 'Drink',  emoji: '🥤', kcal: 60,  p: 1,   c: 14,  f: 0.4,  serving: 350 },

  // --- Common meals (composite) ---
  { id: 'avotoast',      name: 'Avocado toast',          cat: 'Meal',   emoji: '🥑', kcal: 250, p: 7,   c: 28,  f: 13,   serving: 1 },
  { id: 'salad-chicken', name: 'Chicken Caesar salad',   cat: 'Meal',   emoji: '🥗', kcal: 380, p: 30,  c: 14,  f: 22,   serving: 1 },
  { id: 'burrito',       name: 'Chicken burrito',        cat: 'Meal',   emoji: '🌯', kcal: 520, p: 28,  c: 60,  f: 18,   serving: 1 },
  { id: 'pizza-slice',   name: 'Pizza slice (cheese)',   cat: 'Meal',   emoji: '🍕', kcal: 270, p: 12,  c: 36,  f: 10,   serving: 1 },
  { id: 'burger',        name: 'Cheeseburger',           cat: 'Meal',   emoji: '🍔', kcal: 540, p: 25,  c: 40,  f: 30,   serving: 1 },
  { id: 'sushi-roll',    name: 'Sushi roll (8 pcs)',     cat: 'Meal',   emoji: '🍣', kcal: 340, p: 9,   c: 60,  f: 7,    serving: 1 },
  { id: 'padthai',       name: 'Pad Thai',               cat: 'Meal',   emoji: '🍜', kcal: 540, p: 22,  c: 80,  f: 18,   serving: 1 },
  { id: 'falafel-wrap',  name: 'Falafel wrap',           cat: 'Meal',   emoji: '🌯', kcal: 430, p: 14,  c: 50,  f: 20,   serving: 1 },
  { id: 'oatmeal',       name: 'Oatmeal (cooked w/water)',cat: 'Meal',   emoji: '🥣', kcal: 71,  p: 2.5, c: 12,  f: 1.3 },
  { id: 'pancakes',      name: 'Pancakes (2)',           cat: 'Meal',   emoji: '🥞', kcal: 350, p: 9,   c: 50,  f: 13,   serving: 1 },
  { id: 'acai-bowl',     name: 'Açaí bowl',              cat: 'Meal',   emoji: '🍇', kcal: 380, p: 6,   c: 70,  f: 8,    serving: 1 },
  { id: 'ramen',         name: 'Ramen bowl',             cat: 'Meal',   emoji: '🍜', kcal: 460, p: 18,  c: 60,  f: 16,   serving: 1 },
  { id: 'curry-chick',   name: 'Chicken curry w/ rice',  cat: 'Meal',   emoji: '🍛', kcal: 580, p: 30,  c: 75,  f: 18,   serving: 1 },
];

// Helpful presets for adding foods quickly (used for default portion)
const DEFAULT_SERVING = (food) => food.serving || 100;
