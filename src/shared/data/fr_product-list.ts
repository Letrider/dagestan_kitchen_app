import type { DishType } from "../types";

const fr_productList: DishType[] = [
    {
        id: 'kebab',
        name: 'Chachlyk (brochette)',
        time: 60,
        rate: 4.7,
        imgClass: 'Shashlik_FULL',
        img: '/images/dishes/kebab.jpg',
        categories: ['viande', 'grillade'],
        ingredients: [
            '500 g de bœuf (ou de poulet)',
            '1 gros oignon',
            '3–4 gousses d’ail',
            'Jus d’un citron',
            '3 c. à soupe d’huile d’olive',
            'Sel et poivre selon le goût'
        ],
        steps: [
            'Coupez la viande en petits morceaux.',
            'Hachez finement l’oignon et l’ail.',
            'Mélangez l’oignon, l’ail, le jus de citron, l’huile, le sel et le poivre.',
            'Faites mariner la viande pendant 1–2 heures.',
            'Enfilez la viande sur des brochettes.',
            'Faites griller ou cuire à la poêle jusqu’à ce qu’elle soit bien dorée.',
            'Servez chaud avec des légumes ou du riz.'
        ],
        persons: "pour 2–3 personnes",
        size: "Grand",
    },
    {
        id: 'hinkal',
        name: 'Khinkal',
        time: 90,
        imgClass: 'Hinkal_FULL',
        img: '/images/dishes/hinkal.jpg',
        rate: 4.6,
        categories: ['pâte', 'traditionnel'],
        ingredients: [
            '500 g de farine',
            '1 œuf',
            '1 verre d’eau',
            '1 c. à café de sel',
            '500 g de bœuf ou d’agneau',
            '1 oignon',
            '3–4 gousses d’ail',
            'Sel et poivre selon le goût'
        ],
        steps: [
            'Pétrissez une pâte avec la farine, l’œuf, l’eau et le sel. Laissez reposer 30 minutes.',
            'Hachez la viande, l’oignon et l’ail. Salez et poivrez.',
            'Étalez la pâte et découpez des carrés de 10×10 cm.',
            'Déposez la farce au centre et pincez les bords.',
            'Faites cuire à la vapeur 20 minutes.',
            'Servez chaud avec une sauce.'
        ],
        persons: "pour 2–3 personnes",
        size: "Grand",
    },
    {
        id: 'chudu_with_potato',
        name: 'Tchoudou à la viande et aux pommes de terre',
        time: 40,
        imgClass: 'Chudu_FULL',
        img: '/images/dishes/chudu_with_potato.jpg',
        rate: 4.8,
        categories: ['chudu', 'pâtisserie'],
        ingredients: [
            '400–450 g de farine',
            '300 ml de lait',
            '6 c. à soupe d’huile d’olive',
            '2 c. à café de sucre',
            '7 g de levure sèche',
            '0,5 c. à café de sel',
            '400 g de viande hachée (bœuf ou agneau)',
            '2 pommes de terre',
            '1 oignon',
            '2 c. à soupe de crème ou de mayonnaise',
            '8 c. à soupe d’eau',
            'Épices selon le goût (coriandre, paprika, poivre)'
        ],
        steps: [
            'Mélangez la farine, la levure, le sucre et le sel. Ajoutez le lait tiède et l’huile, puis pétrissez une pâte souple. Laissez reposer 30–40 minutes.',
            'Coupez les pommes de terre et l’oignon en petits dés. Mélangez avec la viande, la crème, l’eau et les épices.',
            'Divisez la pâte en deux parties : une grande et une petite.',
            'Étalez la grande partie et placez-la sur une plaque de cuisson.',
            'Répartissez la garniture en laissant 2 cm de bord.',
            'Recouvrez avec la petite partie de pâte, pincez les bords et faites un trou au centre.',
            'Laissez lever 30 minutes, badigeonnez de crème ou de jaune d’œuf.',
            'Faites cuire à 180°C pendant environ 1 heure (couvrez de papier aluminium si nécessaire).',
            'Badigeonnez de beurre fondu et servez chaud.'
        ],
        persons: "pour 2–3 personnes",
        size: "Grand",
    },
    {
        id: 'chepalgash',
        name: 'Tchepalgach (galette au fromage et aux herbes)',
        time: 35,
        imgClass: 'Chepalgash_FULL',
        img: '/images/dishes/chepalgash.jpg',
        rate: 4.9,
        categories: ['pâtisserie', 'végétarien'],
        ingredients: [
            '400 g de farine',
            '1 verre de kéfir',
            '1 c. à café de bicarbonate de soude',
            '1 c. à café de sel',
            '200 g de fromage maison ou de suluguni',
            'Un bouquet d’herbes (aneth, persil, coriandre)',
            'Beurre pour badigeonner'
        ],
        steps: [
            'Pétrissez une pâte souple avec la farine, le kéfir, la soude et le sel. Laissez reposer 15 minutes.',
            'Hachez finement les herbes et mélangez-les avec le fromage râpé.',
            'Divisez la pâte en portions, étalez-les et placez la garniture au centre.',
            'Formez des galettes et aplatissez légèrement.',
            'Faites cuire dans une poêle sèche jusqu’à ce qu’elles soient dorées des deux côtés.',
            'Badigeonnez de beurre et servez chaud.'
        ],
        persons: "pour 2–3 personnes",
        size: "Moyen",
    },
    {
        id: 'urbech',
        name: 'Ourbech (pâte de graines)',
        time: 15,
        imgClass: 'Urbech_FULL',
        img: '/images/dishes/urbech.jpg',
        rate: 4.8,
        categories: ['dessert', 'santé'],
        ingredients: [
            '200 g de graines de lin, de sésame ou de noyaux d’abricot',
            '1–2 c. à soupe de miel (facultatif)'
        ],
        steps: [
            'Rincez et séchez les graines ou les noyaux.',
            'Faites-les légèrement griller dans une poêle sèche.',
            'Mixez-les jusqu’à obtenir une pâte homogène.',
            'Ajoutez le miel selon le goût.',
            'Conservez dans un pot au réfrigérateur. Servez avec du pain ou des crêpes.'
        ],
        persons: "pour 4 personnes",
        size: "Petit",
    },
    {
        id: 'kurze',
        name: 'Kourze (raviolis daghestanais)',
        time: 70,
        imgClass: 'Kurze_FULL',
        img: '/images/dishes/kurze.jpg',
        rate: 4.7,
        categories: ['viande', 'pâte'],
        ingredients: [
            '400 g de farine',
            '1 œuf',
            '150 ml d’eau',
            '1 c. à café de sel',
            '400 g de viande d’agneau hachée',
            '1 oignon',
            'Sel, poivre et cumin selon le goût'
        ],
        steps: [
            'Pétrissez une pâte ferme avec la farine, l’œuf, l’eau et le sel.',
            'Mélangez la viande hachée avec l’oignon finement coupé et les épices.',
            'Étalez la pâte et découpez des cercles.',
            'Placez la farce au centre et pliez en forme de bateau.',
            'Faites cuire dans l’eau salée pendant 10–12 minutes.',
            'Servez avec de la crème aigre ou une sauce à l’ail.'
        ],
        persons: "pour 3–4 personnes",
        size: "Moyen",
    },
    {
        id: 'lak_pie',
        name: 'Tourte lak (à la citrouille et au riz)',
        time: 60,
        imgClass: 'LakPie_FULL',
        img: '/images/dishes/lak-pie.jpg',
        rate: 4.8,
        categories: ['pâtisserie', 'traditionnel'],
        ingredients: [
            '400 g de farine',
            '150 ml de kéfir',
            '1 c. à café de bicarbonate de soude',
            '1 c. à café de sel',
            '300 g de citrouille râpée',
            '100 g de riz cuit',
            '1 oignon',
            'Beurre selon le goût'
        ],
        steps: [
            'Préparez une pâte avec la farine, le kéfir, la soude et le sel. Laissez reposer 15 minutes.',
            'Faites revenir l’oignon, ajoutez la citrouille et le riz cuit.',
            'Étalez une galette, déposez la garniture et recouvrez d’une seconde couche de pâte.',
            'Faites cuire au four à 180°C pendant 30–40 minutes.',
            'Badigeonnez de beurre fondu avant de servir.'
        ],
        persons: "pour 3 personnes",
        size: "Grand",
    },
    {
        id: 'kurut_soup',
        name: 'Tcherkeska (soupe au kurut)',
        time: 45,
        imgClass: 'KurutSoup_FULL',
        img: '/images/dishes/kurut-soup.jpg',
        rate: 4.6,
        categories: ['soupe', 'traditionnel'],
        ingredients: [
            '1 litre d’eau',
            '4–5 boules de kurut',
            '200 g de nouilles ou de riz',
            '1 oignon',
            '1 c. à soupe de beurre',
            'Sel et herbes selon le goût'
        ],
        steps: [
            'Dissolvez le kurut dans l’eau chaude jusqu’à obtenir un mélange homogène.',
            'Ajoutez les nouilles ou le riz et faites cuire jusqu’à ce qu’ils soient tendres.',
            'Faites revenir l’oignon dans le beurre et ajoutez-le à la soupe.',
            'Salez et parsemez d’herbes avant de servir.'
        ],
        persons: "pour 2–3 personnes",
        size: "Moyen",
    }
] as const;

export { fr_productList };
