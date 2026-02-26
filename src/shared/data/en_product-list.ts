import type { DishType } from "../types";

const en_productList: DishType[] = [
    {
        id: 'kebab',
        name: 'Shish Kebab',
        time: 60,
        rate: 4.7,
        imgClass: 'Shashlik_FULL',
        img: '/images/food/kebab-full.png',
        categories: ['meat', 'grilled'],
        ingredients: [
            '500 g beef (or chicken)',
            '1 large onion',
            '3–4 cloves of garlic',
            'Juice of 1 lemon',
            '3 tbsp olive oil',
            'Salt and pepper to taste'
        ],
        steps: [
            'Cut the meat into small pieces.',
            'Chop the onion and garlic finely.',
            'Mix onion, garlic, lemon juice, oil, salt, and pepper.',
            'Marinate the meat for 1–2 hours.',
            'Thread the meat onto skewers.',
            'Grill or fry until cooked through.',
            'Serve hot with vegetables or rice.'
        ],
        persons: "for 2–3 persons",
        size: "Large",
    },
    {
        id: 'hinkal',
        name: 'Hinkal',
        time: 90,
        imgClass: 'Hinkal_FULL',
        img: '/images/food/hinkal-full.png',
        rate: 4.6,
        categories: ['dough', 'traditional'],
        ingredients: [
            '500 g flour',
            '1 egg',
            '1 cup water',
            '1 tsp salt',
            '500 g beef or lamb',
            '1 onion',
            '3–4 cloves of garlic',
            'Salt and pepper to taste'
        ],
        steps: [
            'Knead dough from flour, egg, water, and salt. Let it rest for 30 minutes.',
            'Chop meat, onion, and garlic finely. Season with salt and pepper.',
            'Roll out the dough and cut into 10x10 cm squares.',
            'Place the filling in the center of each square and pinch the edges.',
            'Steam for 20 minutes.',
            'Serve hot with sauce.'
        ],
        persons: "for 2–3 persons",
        size: "Large",
    },
    {
        id: 'chudu_with_potato',
        name: 'Chudu with meat and potato',
        time: 40,
        imgClass: 'Chudu_FULL',
        img: '/images/food/chudu-full.png',
        rate: 4.8,
        categories: ['chudu', 'pastry'],
        ingredients: [
            '400–450 g flour',
            '300 ml milk',
            '6 tbsp olive oil',
            '2 tsp sugar',
            '7 g dry yeast',
            '0.5 tsp salt',
            '400 g beef or lamb mince',
            '2 potatoes',
            '1 onion',
            '2 tbsp sour cream or mayonnaise',
            '8 tbsp water',
            'Spices to taste (coriander, paprika, pepper)'
        ],
        steps: [
            'Mix flour, yeast, sugar, and salt. Add warm milk and oil, knead a soft dough. Leave for 30–40 minutes.',
            'Chop potatoes and onion finely. Mix with minced meat, sour cream, water, and spices.',
            'Divide dough into two parts: one larger, one smaller.',
            'Roll out the larger part and place it on a baking tray.',
            'Spread the filling evenly, leaving 1.5–2 cm edges.',
            'Cover with the smaller part of dough and pinch the edges. Make a small hole in the center.',
            'Let rest for 30 minutes, brush with sour cream or egg yolk.',
            'Bake at 180°C for about 1 hour (cover with foil if needed).',
            'Brush with butter and serve warm.'
        ],
        persons: "for 2–3 persons",
        size: "Large",
    },
    {
        id: 'chepalgash',
        name: 'Chepalgash (flatbread with herbs and cheese)',
        time: 35,
        imgClass: 'Chepalgash_FULL',
        img: '/images/food/chepalgash-full.png',
        rate: 4.9,
        categories: ['pastry', 'vegetarian'],
        ingredients: [
            '400 g flour',
            '1 cup kefir',
            '1 tsp baking soda',
            '1 tsp salt',
            '200 g homemade cheese or suluguni',
            'A bunch of herbs (dill, parsley, cilantro)',
            'Butter for brushing'
        ],
        steps: [
            'Knead soft dough from flour, kefir, soda, and salt. Let it rest for 15 minutes.',
            'Chop herbs and mix with grated cheese.',
            'Divide dough into parts, roll out circles and add filling.',
            'Shape into flatbreads and roll out slightly.',
            'Fry on a dry skillet on both sides until golden brown.',
            'Brush with butter and serve hot.'
        ],
        persons: "for 2–3 persons",
        size: "Medium",
    },
    {
        id: 'urbech',
        name: 'Urbech (seed paste)',
        time: 15,
        imgClass: 'Urbech_FULL',
        img: '/images/food/urbech-full.png',
        rate: 4.8,
        categories: ['dessert', 'healthy'],
        ingredients: [
            '200 g flax, sesame, or apricot kernels',
            '1–2 tbsp honey (optional)'
        ],
        steps: [
            'Rinse and dry the seeds or kernels.',
            'Toast lightly in a dry pan until aromatic.',
            'Grind in a blender until it becomes a paste.',
            'Add honey to taste.',
            'Store in a jar in the refrigerator. Serve with bread or pancakes.'
        ],
        persons: "for 4 persons",
        size: "Small",
    },
    {
        id: 'kurze',
        name: 'Kurze (Dagestani dumplings)',
        time: 70,
        imgClass: 'Kurze_FULL',
        img: '/images/food/kurze-full.png',
        rate: 4.7,
        categories: ['meat', 'dough'],
        ingredients: [
            '400 g flour',
            '1 egg',
            '150 ml water',
            '1 tsp salt',
            '400 g minced lamb',
            '1 onion',
            'Salt, pepper, cumin to taste'
        ],
        steps: [
            'Knead firm dough from flour, egg, water, and salt.',
            'Mix minced meat with chopped onion and spices.',
            'Roll out the dough and cut into circles.',
            'Place filling, fold, and pinch the edges into boat shapes.',
            'Boil for 10–12 minutes in salted water.',
            'Serve with sour cream, garlic sauce, or broth.'
        ],
        persons: "for 3–4 persons",
        size: "Medium",
    },
    {
        id: 'lak_pie',
        name: 'Lak Pie with pumpkin and rice',
        time: 60,
        imgClass: 'LakPie_FULL',
        img: '/images/food/lak-pie-full.png',
        rate: 4.8,
        categories: ['baking', 'traditional'],
        ingredients: [
            '400 g flour',
            '150 ml kefir',
            '1 tsp baking soda',
            '1 tsp salt',
            '300 g pumpkin',
            '100 g boiled rice',
            '1 onion',
            'Butter to taste'
        ],
        steps: [
            'Make dough from flour, kefir, soda, and salt. Let rest for 15 minutes.',
            'Grate pumpkin, mix with rice and fried onion.',
            'Roll out one layer of dough, add filling, and cover with another layer.',
            'Bake at 180°C for 30–40 minutes.',
            'Brush the pie with butter before serving.'
        ],
        persons: "for 3 persons",
        size: "Large",
    },
    {
        id: 'kurut_soup',
        name: 'Chirkeska (soup with kurut)',
        time: 45,
        imgClass: 'KurutSoup_FULL',
        img: '/images/food/kurut-soup-full.png',
        rate: 4.6,
        categories: ['soup', 'traditional'],
        ingredients: [
            '1 liter water',
            '4–5 balls of kurut (dried fermented milk)',
            '200 g noodles or rice',
            '1 onion',
            '1 tbsp butter',
            'Salt and herbs to taste'
        ],
        steps: [
            'Dissolve kurut in hot water until smooth.',
            'Add noodles or rice and cook until soft.',
            'Fry onion in butter and add to the soup.',
            'Season with salt and top with herbs before serving.'
        ],
        persons: "for 2–3 persons",
        size: "Medium",
    }
] as const;

export { en_productList };
