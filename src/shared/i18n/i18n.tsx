import LocalizedStrings from "react-localization";
import { Languages } from "../types";

export const LanguageNameMap: Record<Languages, () => string> = {
    [Languages.ru]: () => i18n.langRu,
    [Languages.en]: () => i18n.langEn,
    [Languages.fr]: () => i18n.langFr,
};

export const i18n = new LocalizedStrings({
    ru: {
        routeHome: 'Главная',
        routeLovely: 'Любимое',
        routeNear: 'Рядом',
        routeUser: 'Профиль',
        routeFilters: 'Фильтры',
        //
        details: 'Детали',
        //
        header: 'Что сегодня приготовим?',
        find: 'Поиск',
        //
        popular: 'Популярное',
        chudu: 'Чуду',
        trKitchen: 'Традиционная кухня',
        curze: 'Курзе',
        kebab: 'Шашлык',
        //
        list: 'Список блюд',
        chuduPotato: 'Чуду с картофелем',
        chuduMeat: 'Чуду с мясом',
        kebabRam: 'Шашлык из баранины',
        kebabPistols: 'Шашлык пистолеты',
        trDish: 'Традиционное блюдо',
        //
        minute: 'минут',

        placeholder: 'Поиск',

        chooseLanguage: 'Выберите язык',
        choose: 'Выбрать',

        touristStart: 'С чего начать туристу',
        filterFast: 'До 45 мин',
        filterVegetarian: 'Вегетарианское',
        filterMustTry: 'Обязательно попробовать',
        filterHalal: 'Халяль',
        filterTime: 'Время приготовления',
        filterType: 'Тип блюда',
        filterRate: 'Рейтинг',
        filterAny: 'Любой',
        filterReset: 'Сбросить',

        langRu: 'Русский',
        langEn: 'Английский',
        langFr: 'Французский',

        noResults: 'Ничего не найдено',

        categories: 'Категории',
        categoryDishesCount: 'блюд',
        categoryAverageRate: 'средний рейтинг',
        categoryEmptySubtitle: 'Попробуйте вернуться назад и выбрать другую категорию.',
        categoryDescDefault: 'Подборка традиционных вкусов Дагестана.',
        categoryDescChudu: 'Тонкие лепешки с сочной начинкой — один из главных гастро-символов региона.',
        categoryDescTraditional: 'Классические блюда домашней кухни, которые передаются из поколения в поколение.',
        categoryDescCurze: 'Нежные дагестанские пельмени с разными начинками и насыщенным вкусом.',
        categoryDescKebab: 'Ароматные мясные блюда на углях для плотного и сытного обеда.',

        searchTitle: 'Поиск блюд',
        searchSubtitle: 'Найдите рецепт, категорию или ингредиент',
        searchOpen: 'Открыть поиск',
        searchCancel: 'Отмена',
        searchResults: 'Результаты',
        searchRecent: 'Недавние запросы',
        searchTrending: 'Популярно сейчас',
        searchFiltersApplied: 'Фильтры применены',
        searchNoFilteredResults: 'По выбранным фильтрам блюд не найдено',
        searchFilteredCount: 'Показано блюд: {count}',

        menuTitle: 'Меню',
        menuSubtitle: 'Навигация по приложению',
        menuHome: 'Главная',
        menuFavorites: 'Любимые блюда',
        menuProfile: 'Профиль',
        menuFilters: 'Фильтры',
        menuLanguage: 'Язык',

        favoritesTitle: 'Любимые блюда',
        favoritesSubtitle: 'Ваши сохранённые рецепты',
        favoritesEmpty: 'Пока нет любимых блюд',
        favoritesEmptySubtitle: 'Нажмите на сердечко в карточке блюда, чтобы добавить его в любимые.',

        profileDefaultName: 'Гость Dagestan Kitchen',
        profileDefaultCity: 'Добавьте ваш город',
        profileRecentSearches: 'Последние поиски',
        profileShoppingItems: 'Товары в списке',
        profilePersonal: 'Личные данные',
        profileNameLabel: 'Имя',
        profileNamePlaceholder: 'Например: Амина',
        profileCityLabel: 'Город',
        profileCityPlaceholder: 'Например: Махачкала',
        profileAboutLabel: 'О себе',
        profileAboutPlaceholder: 'Коротко о ваших кулинарных предпочтениях',
        profilePreferences: 'Предпочтения',
        profilePrefVegetarian: 'Показывать больше вегетарианских блюд',
        profilePrefHalal: 'Показывать halal-friendly блюда',
        profileSave: 'Сохранить профиль',
        profileSaving: 'Сохраняем...',
        profileSaved: 'Профиль сохранён',
        profileReset: 'Сбросить',

        servings: 'порции',
        ingredientsTitle: 'Ингредиенты:',
        addToShoppingList: 'В список покупок',
        cookingTitle: 'Приготовление:',
        stepLabel: 'Шаг',
        stepTimerTitle: 'Таймер шага',
        timerPause: 'Пауза',
        timerStart: 'Старт',
        timerReset: 'Сброс',
        shoppingListTitle: 'Список покупок:',
        removeChecked: 'Удалить отмеченные',
        shoppingListEmpty: 'Список пока пуст.',

        nearestNoDish: 'Блюдо',
        distanceKm: 'км',
        avgCheckLabel: 'Средний чек',
        priceLabel: 'Цена',
        nearPlacesNotFound: 'Заведения рядом не найдены.',
        nearSize: 'Размер',
        nearNearestPlace: 'Ближайшее заведение',
        nearTaxi: 'На такси',
        mapLoading: 'Загрузка..',
        mapYouHere: 'Вы здесь',
        mapNearestPlaceBalloon: 'Ближайшее заведение',

        tabs: {
            recipe: 'Рецепт',
            near: 'Рядом',
        }
    },


    en: {
        routeHome: 'Home',
        routeLovely: 'Lovely',
        routeNear: 'Near',
        routeUser: 'Profile',
        routeFilters: 'Filters',
        //
        details: 'Details',
        //
        header: 'What are we going to cook?',
        find: 'Find',
        //
        popular: 'Popular',
        chudu: 'Chudu',
        trKitchen: 'Traditional cooking',
        curze: 'Curze',
        kebab: 'Kebab',
        //
        list: 'Dish list',
        chuduPotato: 'Chudu with potato',
        chuduMeat: 'Chudu with meat',
        kebabRam: 'Lamb kebab',
        kebabPistols: 'Barbecue pistols',
        trDish: 'Traditional dish',
        //
        minute: 'minutes',

        //
        placeholder: 'Search',

        chooseLanguage: 'Choose language',
        choose: 'Choose',

        touristStart: 'Start here for tourists',
        filterFast: 'Up to 45 min',
        filterVegetarian: 'Vegetarian',
        filterMustTry: 'Must try',
        filterHalal: 'Halal friendly',
        filterTime: 'Cooking time',
        filterType: 'Dish type',
        filterRate: 'Rating',
        filterAny: 'Any',
        filterReset: 'Reset',

        langRu: 'Russian',
        langEn: 'English',
        langFr: 'French',

        noResults: 'Nothing was found',

        categories: 'Categories',
        categoryDishesCount: 'dishes',
        categoryAverageRate: 'average rating',
        categoryEmptySubtitle: 'Try going back and selecting another category.',
        categoryDescDefault: 'A curated selection of traditional Dagestan flavors.',
        categoryDescChudu: 'Thin flatbreads with juicy fillings — one of the key food symbols of the region.',
        categoryDescTraditional: 'Classic home-style dishes passed down from generation to generation.',
        categoryDescCurze: 'Tender Dagestan dumplings with various fillings and rich flavor.',
        categoryDescKebab: 'Fragrant grilled meat dishes for a hearty meal.',

        searchTitle: 'Search dishes',
        searchSubtitle: 'Find a recipe, category, or ingredient',
        searchOpen: 'Open search',
        searchCancel: 'Cancel',
        searchResults: 'Results',
        searchRecent: 'Recent searches',
        searchTrending: 'Trending now',
        searchFiltersApplied: 'Filters applied',
        searchNoFilteredResults: 'No dishes match these filters',
        searchFilteredCount: 'Dishes shown: {count}',

        menuTitle: 'Menu',
        menuSubtitle: 'App navigation',
        menuHome: 'Home',
        menuFavorites: 'Favorite dishes',
        menuProfile: 'Profile',
        menuFilters: 'Filters',
        menuLanguage: 'Language',

        favoritesTitle: 'Favorite dishes',
        favoritesSubtitle: 'Your saved recipes',
        favoritesEmpty: 'No favorite dishes yet',
        favoritesEmptySubtitle: 'Tap the heart on a dish card to add it to favorites.',

        profileDefaultName: 'Dagestan Kitchen guest',
        profileDefaultCity: 'Add your city',
        profileRecentSearches: 'Recent searches',
        profileShoppingItems: 'Shopping list items',
        profilePersonal: 'Personal info',
        profileNameLabel: 'Name',
        profileNamePlaceholder: 'For example: Amina',
        profileCityLabel: 'City',
        profileCityPlaceholder: 'For example: Makhachkala',
        profileAboutLabel: 'About you',
        profileAboutPlaceholder: 'Tell us your food preferences',
        profilePreferences: 'Preferences',
        profilePrefVegetarian: 'Show more vegetarian dishes',
        profilePrefHalal: 'Show halal-friendly dishes',
        profileSave: 'Save profile',
        profileSaving: 'Saving...',
        profileSaved: 'Profile saved',
        profileReset: 'Reset',

        servings: 'servings',
        ingredientsTitle: 'Ingredients:',
        addToShoppingList: 'Add to shopping list',
        cookingTitle: 'Preparation:',
        stepLabel: 'Step',
        stepTimerTitle: 'Step timer',
        timerPause: 'Pause',
        timerStart: 'Start',
        timerReset: 'Reset',
        shoppingListTitle: 'Shopping list:',
        removeChecked: 'Remove checked',
        shoppingListEmpty: 'Shopping list is empty.',

        nearestNoDish: 'Dish',
        distanceKm: 'km',
        avgCheckLabel: 'Avg check',
        priceLabel: 'Price',
        nearPlacesNotFound: 'No nearby places found.',
        nearSize: 'Size',
        nearNearestPlace: 'Nearest place',
        nearTaxi: 'By taxi',
        mapLoading: 'Loading..',
        mapYouHere: 'You are here',
        mapNearestPlaceBalloon: 'Nearest place',

        tabs: {
            recipe: 'Recipe',
            near: 'Near',
        }
    },

    fr: {
        routeHome: 'Maison',
        routeLovely: 'Aimé',
        routeNear: 'À côté',
        routeUser: 'Profil',
        routeFilters: 'Filtres',
        //
        details: 'Détails',
        //
        header: "Quest-ce quon va faire aujourdhui?",
        find: 'Recherche',
        //
        popular: 'Répandu',
        chudu: 'Chudu',
        trKitchen: 'Сuisine traditionnelle',
        curze: 'Curze',
        kebab: 'Kebab',
        //
        list: 'Liste des plats',
        chuduPotato: 'Miracle aux pommels de terre',
        chuduMeat: 'Chudu de viande',
        kebabRam: 'Brochette d\'agneaun',
        kebabPistols: 'Shish kebab',
        trDish: 'Plat traditionnel',
        //
        minute: 'min',

        //
        placeholder: 'Recherche',

        chooseLanguage: 'Sélectionnez la langue',
        choose: 'Entry',

        touristStart: 'Commencer ici pour les touristes',
        filterFast: 'Jusqu\'à 45 min',
        filterVegetarian: 'Végétarien',
        filterMustTry: 'À essayer',
        filterHalal: 'Halal friendly',
        filterTime: 'Temps de cuisson',
        filterType: 'Type de plat',
        filterRate: 'Note',
        filterAny: 'Tous',
        filterReset: 'Réinitialiser',

        langRu: 'Russe',
        langEn: 'Anglais',
        langFr: 'Français',

        noResults: 'Rien trouvé',

        categories: 'Catégories',
        categoryDishesCount: 'plats',
        categoryAverageRate: 'note moyenne',
        categoryEmptySubtitle: 'Revenez en arrière et choisissez une autre catégorie.',
        categoryDescDefault: 'Une sélection des saveurs traditionnelles du Daghestan.',
        categoryDescChudu: 'Fines galettes garnies — lun des symboles culinaires majeurs de la région.',
        categoryDescTraditional: 'Des plats classiques de cuisine familiale transmis de génération en génération.',
        categoryDescCurze: 'De tendres raviolis daghestanais aux farces variées et au goût riche.',
        categoryDescKebab: 'Des plats de viande grillée parfumés pour un repas copieux.',

        searchTitle: 'Rechercher des plats',
        searchSubtitle: 'Trouvez une recette, une catégorie ou un ingrédient',
        searchOpen: 'Ouvrir la recherche',
        searchCancel: 'Annuler',
        searchResults: 'Résultats',
        searchRecent: 'Recherches récentes',
        searchTrending: 'Tendance',
        searchFiltersApplied: 'Filtres appliqués',
        searchNoFilteredResults: 'Aucun plat ne correspond à ces filtres',
        searchFilteredCount: 'Plats affichés : {count}',

        menuTitle: 'Menu',
        menuSubtitle: 'Navigation de l’application',
        menuHome: 'Accueil',
        menuFavorites: 'Plats favoris',
        menuProfile: 'Profil',
        menuFilters: 'Filtres',
        menuLanguage: 'Langue',

        favoritesTitle: 'Plats favoris',
        favoritesSubtitle: 'Vos recettes enregistrées',
        favoritesEmpty: 'Aucun plat favori pour l’instant',
        favoritesEmptySubtitle: 'Appuyez sur le cœur d’une carte plat pour l’ajouter aux favoris.',

        profileDefaultName: 'Invité Dagestan Kitchen',
        profileDefaultCity: 'Ajoutez votre ville',
        profileRecentSearches: 'Recherches récentes',
        profileShoppingItems: 'Articles dans la liste',
        profilePersonal: 'Informations personnelles',
        profileNameLabel: 'Nom',
        profileNamePlaceholder: 'Par exemple : Amina',
        profileCityLabel: 'Ville',
        profileCityPlaceholder: 'Par exemple : Makhatchkala',
        profileAboutLabel: 'À propos de vous',
        profileAboutPlaceholder: 'Parlez de vos préférences culinaires',
        profilePreferences: 'Préférences',
        profilePrefVegetarian: 'Afficher plus de plats végétariens',
        profilePrefHalal: 'Afficher les plats halal-friendly',
        profileSave: 'Enregistrer le profil',
        profileSaving: 'Enregistrement...',
        profileSaved: 'Profil enregistré',
        profileReset: 'Réinitialiser',

        servings: 'portions',
        ingredientsTitle: 'Ingrédients :',
        addToShoppingList: 'Ajouter à la liste',
        cookingTitle: 'Préparation :',
        stepLabel: 'Étape',
        stepTimerTitle: 'Minuteur de l\'étape',
        timerPause: 'Pause',
        timerStart: 'Démarrer',
        timerReset: 'Réinitialiser',
        shoppingListTitle: 'Liste de courses :',
        removeChecked: 'Supprimer cochés',
        shoppingListEmpty: 'La liste est vide.',

        nearestNoDish: 'Plat',
        distanceKm: 'km',
        avgCheckLabel: 'Ticket moyen',
        priceLabel: 'Prix',
        nearPlacesNotFound: 'Aucun lieu à proximité.',
        nearSize: 'Taille',
        nearNearestPlace: 'Lieu le plus proche',
        nearTaxi: 'En taxi',
        mapLoading: 'Chargement..',
        mapYouHere: 'Vous êtes ici',
        mapNearestPlaceBalloon: 'Lieu le plus proche',

        tabs: {
            recipe: 'Recette',
            near: 'Près',
        }
    }
} as const);


export const categoryTitleMap: Record<string, () => string> = {
    Chudu: () => i18n.chudu,
    Traditional: () => i18n.trKitchen,
    Curze: () => i18n.curze,
    Kebab: () => i18n.kebab,
};

export const I18N_getLanguage = () => {
    return i18n.getLanguage() as Languages;
};

export const I18N_setLanguage = (lang: Languages) => {
    i18n.setLanguage(lang);
};

export const flagMap: Record<Languages, string> = {
    [Languages.ru]: '🇷🇺',
    [Languages.en]: '🇬🇧',
    [Languages.fr]: '🇫🇷',
};