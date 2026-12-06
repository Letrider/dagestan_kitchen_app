import { en_productList } from './data/en_product-list';
import { fr_productList } from './data/fr_product-list';
import { ru_productList } from './data/ru_product-list';

export const productsByLang: Record<'ru' | 'en' | 'fr', typeof ru_productList> =
  {
    ru: ru_productList,
    en: en_productList,
    fr: fr_productList,
  };
