import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '@prisma/client';
import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDatabaseUrl } from '../src/common/database-url';

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: getDatabaseUrl(),
  }),
});

type DishTranslationSeed = {
  dishId: string;
  language: 'en' | 'fr';
  name: string;
  info: string;
  steps?: string[];
  ingredients?: string[];
};

type ContentDishSeed = Prisma.DishUncheckedCreateInput & {
  translations?: DishTranslationSeed[];
};

const dishes: Prisma.DishUncheckedCreateInput[] = [
  {
    id: 'dolma',
    name: 'Долма',
    categories: ['мясо', 'традиционное'],
    time: 90,
    imgClass: 'Shashlik_FULL',
    info: 'Долма в виноградных листьях с фаршем, рисом и холодным соусом из мацони.',
    ingredients: [
      'Фарш - 400 г',
      'Рис - 0,5 стакана',
      'Лук - 2 шт.',
      'Виноградные листья - 400 г',
      'Кориандр - 1 пучок',
      'Базилик - 1 пучок',
      'Чеснок - 1 головка',
      'Мацони - 500 г',
    ],
    steps: [
      'Измельчите лук, зелень и половину чеснока в блендере или мясорубке.',
      'Смешайте полученную массу с фаршем и рисом, поперчите и хорошо посолите.',
      'Если виноградные листья плотные, отварите их 5 минут в подсоленном кипятке.',
      'Заверните начинку в листья и плотно уложите долму на дно кастрюли.',
      'Залейте водой так, чтобы она покрывала долму на пару сантиметров, поставьте сверху тарелку и груз.',
      'Готовьте на маленьком огне около часа.',
      'Для соуса смешайте мацони с оставшимся чесноком, солью и перцем.',
      'Проверьте готовность риса и листьев, при необходимости доварите.',
      'Подавайте долму горячей, полив холодным соусом.',
    ],
    stepSeconds: [600, 300, 300, 900, 300, 3600, 300, 180, 120],
    rate: 5,
  },
  {
    id: 'chudu_with_pumpkin',
    name: 'Чуду с тыквой',
    categories: ['чуду', 'вегетарианское'],
    time: 35,
    imgClass: 'Chudu_FULL',
    info: 'Тонкое чуду с нежной тыквенной начинкой и луком.',
    ingredients: [
      'Мука пшеничная - 1,5 стакана',
      'Тыква (пюре) - 200 г',
      'Лук репчатый - 1-2 шт.',
      'Масло сливочное - 50 г',
      'Соль - 1/3 ч. л.',
      'Вода - 150 мл',
      'Перец черный молотый - по вкусу',
    ],
    steps: [
      'Замесите тесто из воды, муки и соли до эластичного состояния и дайте ему отдохнуть 10-15 минут.',
      'Растопите сливочное масло и обжарьте мелко нарезанный лук до золотистого оттенка.',
      'Смешайте тыкву с луком, солью и молотым перцем.',
      'Тонко раскатайте тесто, выложите начинку на одну половину и накройте второй.',
      'Выпустите воздух, скрепите края и при желании прижмите их вилкой.',
      'Обжаривайте чуду на сухой горячей сковороде 3-4 минуты с каждой стороны.',
      'Смажьте готовые чуду сливочным маслом и подавайте немного остывшими.',
    ],
    stepSeconds: [900, 300, 180, 300, 120, 480, 120],
    rate: 4,
  },
  {
    id: 'dargin_chudu_meat_potato',
    name: 'Чуду с мясом и картошкой (даргинское)',
    categories: ['чуду', 'мясо'],
    time: 90,
    imgClass: 'Chudu_FULL',
    info: 'Даргинский пирог-чуду на дрожжевом тесте с мясом и картофелем.',
    ingredients: [
      'Для теста: мука - 400-450 г',
      'Для теста: молоко - 300 мл',
      'Для теста: оливковое масло - 6 ст. л.',
      'Для теста: сахар - 2 ч. л.',
      'Для теста: дрожжи сухие - 7 г',
      'Для теста: соль - 0,5 ч. л.',
      'Для начинки: фарш говяжий - 400 г',
      'Для начинки: картофель - 2 шт.',
      'Для начинки: лук репчатый - 1 шт.',
      'Для начинки: сметана - 2 ст. л.',
      'Для начинки: вода - 8 ст. л.',
      'Для начинки: специи - по вкусу',
    ],
    steps: [
      'Просейте муку, добавьте дрожжи, сахар и соль.',
      'Влейте теплое молоко и масло, замесите мягкое тесто и оставьте его в теплом месте на 30-40 минут.',
      'Для начинки мелко нарежьте картофель и лук, смешайте с фаршем, сметаной, водой, зеленью и специями.',
      'Разделите тесто на две неравные части.',
      'Большую часть раскатайте и выложите на противень.',
      'Распределите начинку, оставляя свободный край 1,5-2 см.',
      'Накройте меньшей частью теста, защипните края и сделайте отверстие для выхода пара.',
      'Дайте пирогу расстояться 30 минут, затем смажьте сметаной или желтком.',
      'Выпекайте при 180°C около часа, при необходимости накройте верх фольгой.',
      'Смажьте готовый пирог сливочным маслом и подавайте горячим.',
    ],
    stepSeconds: [180, 2400, 720, 240, 300, 300, 240, 1800, 3600, 120],
    rate: 5,
  },
  {
    id: 'peanut_halva',
    name: 'Арахисовая халва',
    categories: ['десерт', 'сладости'],
    time: 25,
    imgClass: 'Urbech_FULL',
    info: 'Домашняя халва из арахиса, муки и ванильного сиропа.',
    ingredients: [
      'Арахис - 170 г',
      'Мука - 0,3 стакана',
      'Сахар - 0,3 стакана',
      'Вода - 100 мл',
      'Ваниль - по вкусу',
      'Подсолнечное масло - 50 мл',
    ],
    steps: [
      'Обжарьте арахис на сухой сковороде до светло-золотистого цвета и очистите от кожицы при необходимости.',
      'Обжарьте муку на сухой сковороде до кремового цвета, постоянно помешивая.',
      'Измельчите арахис в блендере.',
      'Добавьте муку и снова измельчите до состояния мелкой пудры.',
      'Сварите сироп из воды, сахара и ванили в течение 5 минут после закипания.',
      'Влейте сироп в ореховую массу и перемешайте.',
      'Выложите массу в форму с пергаментом, смазанным маслом, и уберите в холодильник до застывания.',
      'Перед подачей нарежьте халву порционными кусочками.',
    ],
    stepSeconds: [360, 300, 180, 120, 300, 120, 1800, 120],
    rate: 4,
  },
  {
    id: 'lamb_shashlik',
    name: 'Шашлык из баранины',
    categories: ['мясо', 'на гриле'],
    time: 120,
    imgClass: 'Shashlik_FULL',
    info: 'Сочный шашлык из баранины в луково-пряном маринаде.',
    ingredients: [
      'Баранина - 700 г',
      'Лук репчатый - 1-2 шт.',
      'Приправа для шашлыка - 1 ст. л.',
      'Паприка молотая - 1 ч. л.',
      'Соль - 2 щепотки',
      'Перец черный молотый - 2 щепотки',
      'Уксус 6% - 3 ст. л.',
    ],
    steps: [
      'Зачистите баранину от костей, пленок и жил, затем нарежьте порционными кусочками.',
      'Добавьте уксус и хорошо перемешайте мясо.',
      'Нарежьте лук плотными кружочками и добавьте к мясу.',
      'Всыпьте соль, перец, паприку и приправу для шашлыка.',
      'Тщательно перемешайте и оставьте мариноваться минимум на 1,5-2 часа.',
      'Нанизайте мясо и кольца лука на шампуры.',
      'Жарьте на раскаленных углях 15-20 минут до готовности.',
      'Подавайте со свежей зеленью, помидорами и овощным салатом.',
    ],
    stepSeconds: [600, 120, 300, 180, 5400, 300, 1200, 180],
    rate: 5,
  },
  {
    id: 'plov',
    name: 'Плов',
    categories: ['рис', 'горячее'],
    time: 60,
    imgClass: 'Shashlik_FULL',
    info: 'Плов с говядиной, рисом, морковью и луком.',
    ingredients: [
      'Говядина (1 категория) - 100 г',
      'Рис круглозерный - 26 г',
      'Масло растительное - 8 г',
      'Морковь свежая - 15 г',
      'Лук репчатый - 11 г',
      'Томат-пюре - 5 г',
      'Соль йодированная - 1,5 г',
      'Перец молотый - по желанию',
      'Вода - по необходимости',
    ],
    steps: [
      'Нарежьте говядину небольшими кусочками, посолите и по желанию поперчите.',
      'Обжарьте мясо на растительном масле до полуготовности.',
      'Нарежьте лук кубиками, морковь соломкой и потушите их с томат-пюре.',
      'Соедините овощи с мясом и перемешайте.',
      'Залейте бульоном или водой и доведите до кипения.',
      'Промойте рис и добавьте его в плов.',
      'Долейте воду так, чтобы она покрывала рис на 3 см.',
      'Готовьте до впитывания воды, затем накройте крышкой и доведите в духовке 25-40 минут.',
      'Перед подачей перемешайте плов и подавайте горячим.',
    ],
    stepSeconds: [300, 600, 480, 120, 300, 180, 120, 2100, 120],
    rate: 5,
  },
  {
    id: 'lecho',
    name: 'Лечо',
    categories: ['овощи', 'заготовки'],
    time: 50,
    imgClass: 'Chepalgash_FULL',
    info: 'Классическое лечо из томатов и болгарского перца.',
    ingredients: [
      'Помидоры - 3 кг',
      'Перец болгарский - 2 кг',
      'Сахар - 70-80 г',
      'Соль - 40 г',
      'Перец душистый - 5 шт.',
      'Перец черный - 5 шт.',
      'Гвоздика - 4 шт.',
      'Яблочный уксус (6%) - 1,5 ст. л.',
    ],
    steps: [
      'Подготовьте овощи: у перца удалите плодоножку и семена, затем нарежьте его полосками или квадратиками.',
      'Измельчите томаты в пюре, доведите до кипения и варите 15 минут, снимая пену.',
      'Измельчите специи удобным способом.',
      'Добавьте в томатное пюре болгарский перец и снова доведите до кипения.',
      'Введите соль, сахар и специи, затем готовьте на медленном огне 15 минут.',
      'За 5 минут до готовности влейте яблочный уксус.',
      'Разлейте горячее лечо по стерильным банкам и закатайте крышками.',
      'Переверните банки, укутайте до остывания и храните в прохладном месте.',
    ],
    stepSeconds: [720, 900, 180, 180, 900, 300, 600, 7200],
    rate: 4,
  },
  {
    id: 'shurpa',
    name: 'Шурпа из баранины',
    categories: ['суп', 'мясо'],
    time: 180,
    imgClass: 'KurutSoup_FULL',
    info: 'Насыщенная шурпа из баранины с нутом, картофелем и овощами.',
    ingredients: [
      'Мясо баранины - 500 г',
      'Картофель - 4 шт.',
      'Морковь - 2 шт.',
      'Болгарский перец - 2 шт.',
      'Острый перец чили - 2-3 шт.',
      'Лук репчатый - 1-2 шт.',
      'Горох нут - 300 г',
      'Чеснок - 3 зубчика',
      'Зира - 1 ч. л.',
      'Кориандр - 0,5 ч. л.',
      'Красный молотый перец - по вкусу',
      'Помидоры - 2 шт.',
    ],
    steps: [
      'Промойте мясо, залейте холодной водой и варите 15 минут.',
      'Добавьте замоченный нут и целый перец чили, затем варите больше часа.',
      'Добавьте нарезанный полукольцами лук, посолите и варите еще около часа.',
      'За 30 минут до готовности добавьте крупно нарезанную морковь и картофель.',
      'За 20 минут до готовности добавьте крупно нарезанный болгарский перец.',
      'За 5 минут до конца положите помидоры, чеснок и специи.',
      'Часть зелени добавьте в суп, остальную подайте в тарелках.',
      'Разлейте шурпу по кассам и подавайте со свежими лепешками.',
    ],
    stepSeconds: [900, 4200, 3600, 1800, 1200, 300, 120, 120],
    rate: 5,
  },
  {
    id: 'urbech_peanut',
    name: 'Урбеч',
    categories: ['десерт', 'здоровое питание'],
    time: 20,
    imgClass: 'Urbech_FULL',
    info: 'Арахисовый урбеч с медом, маслом и вариантом с какао.',
    ingredients: [
      'Арахис очищенный - 250 г',
      'Мед жидкий - 15 г',
      'Масло растительное - 40 г',
      'Соль - по вкусу',
      'Какао-порошок - 1 ч. л.',
    ],
    steps: [
      'Подсушите арахис на сухой сковороде или в духовке до золотистого цвета.',
      'Переложите арахис в кухонный комбайн, добавьте щепотку соли и измельчите на высокой скорости.',
      'Когда арахис начнет превращаться в пасту, добавьте растительное масло и мед.',
      'Продолжайте перемалывать до однородной арахисовой пасты.',
      'Половину урбеча переложите в баночку.',
      'К оставшейся части добавьте какао-порошок и еще раз кратко перемешайте.',
      'Разложите урбеч по баночкам и подавайте небольшими порциями.',
    ],
    stepSeconds: [300, 480, 120, 300, 60, 60, 120],
    rate: 4,
  },
  {
    id: 'apricot_porridge_with_urbech',
    name: 'Абрикосовая каша с урбечем',
    categories: ['десерт', 'каша'],
    time: 30,
    imgClass: 'Urbech_FULL',
    info: 'Сладкая каша из кураги с заправкой из урбеча, меда и масла.',
    ingredients: [
      'Курага - 150 г',
      'Сахар - 1 ст. л.',
      'Мука - 2 ст. л.',
      'Вода - 500 мл',
      'Урбеч - 2 ст. л.',
      'Мед жидкий - 1 ст. л.',
      'Масло растительное - 1 ч. л.',
    ],
    steps: [
      'Промойте курагу, залейте водой и поставьте кастрюлю на огонь.',
      'Варите курагу на слабом огне до полного размягчения.',
      'Пюрируйте курагу погружным блендером прямо в кастрюле.',
      'Добавьте сахар по вкусу.',
      'Всыпьте муку и сразу размешайте венчиком, чтобы не было комочков.',
      'Проварите кашу 7-10 минут на слабом огне.',
      'Для заправки смешайте урбеч, мед и растительное масло до однородности.',
      'Подавайте горячую кашу, полив ее урбечной заправкой.',
    ],
    stepSeconds: [180, 1200, 120, 60, 120, 600, 120, 60],
    rate: 4,
  },
  {
    id: 'avar_hinkal',
    name: 'Аварский хинкал',
    categories: ['traditional', 'традиционное', 'мясо', 'тесто'],
    time: 120,
    imgClass: 'Hinkal_FULL',
    info: 'Аварский хинкал с кусочками теста, мясным бульоном и чесночно-томатным соусом.',
    ingredients: [
      'Говядина или баранина на кости - 700 г',
      'Вода - 2,5 л',
      'Мука пшеничная - 500 г',
      'Кефир - 250 мл',
      'Сода - 0,5 ч. л.',
      'Соль - 1,5 ч. л.',
      'Картофель - 4 шт.',
      'Помидоры протертые - 250 г',
      'Чеснок - 5 зубчиков',
      'Сливочное масло - 40 г',
      'Зелень - по вкусу',
    ],
    steps: [
      'Промойте мясо, залейте холодной водой, доведите до кипения и снимите пену.',
      'Посолите бульон и варите мясо на слабом огне до мягкости.',
      'Замесите мягкое тесто из муки, кефира, соды и соли.',
      'Дайте тесту отдохнуть 15-20 минут под полотенцем.',
      'Раскатайте тесто толщиной около 1 см и нарежьте ромбами.',
      'Отварите картофель в части бульона или отдельно до готовности.',
      'Для соуса прогрейте протертые помидоры со сливочным маслом, чесноком и солью.',
      'Отварите хинкал в кипящем бульоне небольшими партиями.',
      'Каждый кусочек сразу проколите вилкой, чтобы хинкал не осел.',
      'Подавайте мясо, хинкал, картофель, бульон и соус отдельно.',
    ],
    stepSeconds: [600, 5400, 600, 1200, 420, 1500, 600, 600, 180, 300],
    rate: 5,
  },
  {
    id: 'kurze_meat',
    name: 'Курзе с мясом',
    categories: ['curze', 'курзе', 'мясо', 'traditional'],
    time: 80,
    imgClass: 'Curze_FULL',
    info: 'Дагестанские курзе с сочной мясной начинкой и характерной косичкой по краю.',
    ingredients: [
      'Мука пшеничная - 450 г',
      'Вода - 220 мл',
      'Яйцо - 1 шт.',
      'Соль - 1 ч. л.',
      'Фарш говяжий или бараний - 500 г',
      'Лук репчатый - 2 шт.',
      'Кинза - 0,5 пучка',
      'Черный перец - по вкусу',
      'Бульон или вода в начинку - 3-4 ст. л.',
      'Сливочное масло - для подачи',
    ],
    steps: [
      'Замесите плотное тесто из муки, воды, яйца и соли.',
      'Накройте тесто и оставьте отдыхать на 20 минут.',
      'Мелко нарежьте лук и зелень.',
      'Смешайте фарш с луком, зеленью, солью, перцем и небольшим количеством бульона.',
      'Раскатайте тесто тонким пластом и вырежьте кружки.',
      'Выложите начинку на каждый кружок.',
      'Слепите курзе, формируя плотную косичку по краю.',
      'Отварите курзе в подсоленной кипящей воде до готовности.',
      'Подавайте горячими со сливочным маслом или соусом.',
    ],
    stepSeconds: [600, 1200, 300, 420, 600, 300, 900, 720, 120],
    rate: 5,
  },
  {
    id: 'chudu_with_potato',
    name: 'Чуду с картофелем',
    categories: ['chudu', 'чуду', 'вегетарианское'],
    time: 45,
    imgClass: 'Chudu_FULL',
    info: 'Тонкое чуду на сухой сковороде с мягкой картофельной начинкой и сливочным маслом.',
    ingredients: [
      'Мука пшеничная - 400 г',
      'Вода теплая - 220 мл',
      'Соль - 1 ч. л.',
      'Картофель - 600 г',
      'Лук репчатый - 1 шт.',
      'Масло сливочное - 70 г',
      'Черный перец - по вкусу',
      'Зелень - по желанию',
    ],
    steps: [
      'Замесите эластичное тесто из муки, воды и соли.',
      'Накройте тесто и оставьте его отдыхать.',
      'Отварите картофель до мягкости.',
      'Обжарьте мелко нарезанный лук на части сливочного масла.',
      'Разомните картофель, смешайте с луком, перцем и зеленью.',
      'Разделите тесто на шарики и тонко раскатайте.',
      'Выложите начинку на половину лепешки, накройте второй половиной и защипните край.',
      'Жарьте чуду на сухой горячей сковороде с двух сторон.',
      'Смажьте готовые чуду сливочным маслом и сложите стопкой.',
    ],
    stepSeconds: [600, 900, 1200, 360, 300, 420, 420, 480, 120],
    rate: 5,
  },
  {
    id: 'chepalgash_cottage_cheese',
    name: 'Чепалгаш с творогом',
    categories: ['traditional', 'традиционное', 'вегетарианское', 'лепешки'],
    time: 50,
    imgClass: 'Chepalgash_FULL',
    info: 'Нежные лепешки с творожной начинкой, которые после жарки смазывают маслом.',
    ingredients: [
      'Мука пшеничная - 450 г',
      'Кефир - 300 мл',
      'Сода - 0,5 ч. л.',
      'Соль - 1 ч. л.',
      'Творог - 500 г',
      'Яйцо - 1 шт.',
      'Зеленый лук или укроп - по вкусу',
      'Сливочное масло - 80 г',
    ],
    steps: [
      'Смешайте кефир с содой и солью.',
      'Добавьте муку и замесите мягкое тесто.',
      'Оставьте тесто под полотенцем на 15 минут.',
      'Смешайте творог с яйцом, зеленью и щепоткой соли.',
      'Разделите тесто и начинку на равные части.',
      'Заверните начинку в тесто и аккуратно раскатайте лепешки.',
      'Обжарьте чепалгаш на сухой сковороде с двух сторон.',
      'Смажьте горячие лепешки сливочным маслом.',
      'Подавайте теплыми, нарезав на куски.',
    ],
    stepSeconds: [180, 480, 900, 300, 240, 600, 600, 120, 120],
    rate: 4,
  },
  {
    id: 'kurut_soup',
    name: 'Суп с курутом',
    categories: ['traditional', 'традиционное', 'суп'],
    time: 70,
    imgClass: 'KurutSoup_FULL',
    info: 'Сытный горный суп с сушеным кисломолочным курутом, картофелем и зеленью.',
    ingredients: [
      'Курут - 120 г',
      'Вода или бульон - 1,5 л',
      'Картофель - 3 шт.',
      'Лук репчатый - 1 шт.',
      'Морковь - 1 шт.',
      'Масло сливочное - 30 г',
      'Чеснок - 2 зубчика',
      'Зелень - по вкусу',
      'Соль и перец - по вкусу',
    ],
    steps: [
      'Замочите курут в теплой воде и разомните до однородной кисломолочной основы.',
      'Нарежьте картофель, лук и морковь.',
      'Обжарьте лук и морковь на сливочном масле до мягкости.',
      'Доведите воду или бульон до кипения и добавьте картофель.',
      'Добавьте овощную зажарку и варите до готовности картофеля.',
      'Введите разведенный курут, постоянно помешивая.',
      'Прогрейте суп на слабом огне, не допуская бурного кипения.',
      'Добавьте чеснок, зелень, соль и перец.',
      'Дайте супу настояться 5 минут и подавайте горячим.',
    ],
    stepSeconds: [1200, 300, 420, 900, 900, 300, 600, 120, 300],
    rate: 4,
  },
];

const dishTranslations: DishTranslationSeed[] = [
  {
    dishId: 'dolma',
    language: 'en',
    name: 'Dolma',
    info: 'Grape leaves filled with minced meat, rice, and a cold matsoni sauce.',
  },
  {
    dishId: 'dolma',
    language: 'fr',
    name: 'Dolma',
    info: 'Feuilles de vigne farcies à la viande hachée, au riz et servies avec une sauce froide au matsoni.',
  },
  {
    dishId: 'chudu_with_pumpkin',
    language: 'en',
    name: 'Pumpkin chudu',
    info: 'Thin Dagestan flatbread with a tender pumpkin and onion filling.',
  },
  {
    dishId: 'chudu_with_pumpkin',
    language: 'fr',
    name: 'Chudu à la courge',
    info: 'Fine galette daghestanaise avec une garniture tendre à la courge et à l’oignon.',
  },
  {
    dishId: 'dargin_chudu_meat_potato',
    language: 'en',
    name: 'Dargin chudu with meat and potato',
    info: 'A Dargin pie made with yeast dough, meat, and potatoes.',
  },
  {
    dishId: 'dargin_chudu_meat_potato',
    language: 'fr',
    name: 'Chudu dargin à la viande et aux pommes de terre',
    info: 'Tourte darguine à base de pâte levée, de viande et de pommes de terre.',
  },
  {
    dishId: 'peanut_halva',
    language: 'en',
    name: 'Peanut halva',
    info: 'Homemade halva made with peanuts, flour, and vanilla syrup.',
  },
  {
    dishId: 'peanut_halva',
    language: 'fr',
    name: 'Halva aux cacahuètes',
    info: 'Halva maison aux cacahuètes, à la farine et au sirop vanillé.',
  },
  {
    dishId: 'lamb_shashlik',
    language: 'en',
    name: 'Lamb shashlik',
    info: 'Juicy lamb skewers in an onion and spice marinade.',
  },
  {
    dishId: 'lamb_shashlik',
    language: 'fr',
    name: 'Chachlik d’agneau',
    info: 'Brochettes d’agneau juteuses marinées avec oignon et épices.',
  },
  {
    dishId: 'plov',
    language: 'en',
    name: 'Plov',
    info: 'Rice pilaf with beef, carrots, and onion.',
  },
  {
    dishId: 'plov',
    language: 'fr',
    name: 'Plov',
    info: 'Riz pilaf avec bœuf, carottes et oignon.',
  },
  {
    dishId: 'lecho',
    language: 'en',
    name: 'Lecho',
    info: 'Classic tomato and bell pepper preserve.',
  },
  {
    dishId: 'lecho',
    language: 'fr',
    name: 'Letchо',
    info: 'Préparation classique de tomates et de poivrons.',
  },
  {
    dishId: 'shurpa',
    language: 'en',
    name: 'Lamb shurpa',
    info: 'Rich lamb soup with chickpeas, potatoes, and vegetables.',
  },
  {
    dishId: 'shurpa',
    language: 'fr',
    name: 'Chourpa d’agneau',
    info: 'Soupe riche à l’agneau avec pois chiches, pommes de terre et légumes.',
  },
  {
    dishId: 'urbech_peanut',
    language: 'en',
    name: 'Urbech',
    info: 'Peanut urbech with honey, oil, and an optional cocoa version.',
  },
  {
    dishId: 'urbech_peanut',
    language: 'fr',
    name: 'Urbech',
    info: 'Pâte de cacahuètes avec miel, huile et variante au cacao.',
  },
  {
    dishId: 'apricot_porridge_with_urbech',
    language: 'en',
    name: 'Apricot porridge with urbech',
    info: 'Sweet dried apricot porridge with urbech, honey, and oil dressing.',
  },
  {
    dishId: 'apricot_porridge_with_urbech',
    language: 'fr',
    name: 'Bouillie d’abricots à l’urbech',
    info: 'Bouillie sucrée d’abricots secs avec une sauce à l’urbech, au miel et à l’huile.',
  },
  {
    dishId: 'avar_hinkal',
    language: 'en',
    name: 'Avar hinkal',
    info: 'Avar hinkal with dough pieces, meat broth, and garlic tomato sauce.',
  },
  {
    dishId: 'avar_hinkal',
    language: 'fr',
    name: 'Hinkal avar',
    info: 'Hinkal avar avec morceaux de pâte, bouillon de viande et sauce tomate à l’ail.',
  },
  {
    dishId: 'kurze_meat',
    language: 'en',
    name: 'Meat kurze',
    info: 'Dagestan dumplings with juicy meat filling and a braided edge.',
  },
  {
    dishId: 'kurze_meat',
    language: 'fr',
    name: 'Kurze à la viande',
    info: 'Raviolis daghestanais à la viande juteuse avec un bord tressé.',
  },
  {
    dishId: 'chudu_with_potato',
    language: 'en',
    name: 'Potato chudu',
    info: 'Thin flatbread cooked on a dry pan with soft potato filling and butter.',
  },
  {
    dishId: 'chudu_with_potato',
    language: 'fr',
    name: 'Chudu aux pommes de terre',
    info: 'Fine galette cuite à sec avec une garniture de pommes de terre et du beurre.',
  },
  {
    dishId: 'chepalgash_cottage_cheese',
    language: 'en',
    name: 'Chepalgash with cottage cheese',
    info: 'Tender flatbreads with cottage cheese filling, brushed with butter after frying.',
  },
  {
    dishId: 'chepalgash_cottage_cheese',
    language: 'fr',
    name: 'Chepalgash au fromage blanc',
    info: 'Galettes tendres au fromage blanc, badigeonnées de beurre après cuisson.',
  },
  {
    dishId: 'kurut_soup',
    language: 'en',
    name: 'Kurut soup',
    info: 'Hearty mountain soup with dried fermented kurut, potatoes, and herbs.',
  },
  {
    dishId: 'kurut_soup',
    language: 'fr',
    name: 'Soupe au kurut',
    info: 'Soupe montagnarde nourrissante au kurut fermenté séché, pommes de terre et herbes.',
  },
];

const getOrderPhraseRu = (dishName: string) =>
  `Здравствуйте, можно пожалуйста ${dishName.toLowerCase()}?`;

const contentDishesDir = join(process.cwd(), 'prisma', 'content', 'dishes');

const loadContentDishFiles = async (): Promise<ContentDishSeed[]> => {
  try {
    const files = await readdir(contentDishesDir);
    const jsonFiles = files.filter((file) => file.endsWith('.json'));

    return Promise.all(
      jsonFiles.map(async (file) => {
        const raw = await readFile(join(contentDishesDir, file), 'utf8');
        return JSON.parse(raw) as ContentDishSeed;
      }),
    );
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
};

async function main() {
  const contentDishes = await loadContentDishFiles();
  const allDishes = [...dishes, ...contentDishes];
  const contentTranslations = contentDishes.flatMap(
    (dish) => dish.translations ?? [],
  );
  const allTranslations = [...dishTranslations, ...contentTranslations];

  for (const dish of allDishes) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { translations, ...dishSeed } = dish;
    const dishData = {
      ...dishSeed,
      orderPhraseRu: dishSeed.orderPhraseRu ?? getOrderPhraseRu(dishSeed.name),
    };

    await prisma.dish.upsert({
      where: { id: dishSeed.id },
      update: dishData,
      create: dishData,
    });
  }

  for (const translation of allTranslations) {
    await prisma.dishTranslation.upsert({
      where: {
        dishId_language: {
          dishId: translation.dishId,
          language: translation.language,
        },
      },
      update: {
        name: translation.name,
        info: translation.info,
        steps: translation.steps ?? [],
        ingredients: translation.ingredients ?? [],
      },
      create: {
        dishId: translation.dishId,
        language: translation.language,
        name: translation.name,
        info: translation.info,
        steps: translation.steps ?? [],
        ingredients: translation.ingredients ?? [],
      },
    });
  }

  const seededIds = allDishes.map((dish) => dish.id);
  const seededCount = await prisma.dish.count({
    where: {
      id: {
        in: seededIds,
      },
    },
  });

  console.log(`Seeded ${seededCount} dishes.`);
}

main()
  .catch((error) => {
    console.error('Failed to seed dishes', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
