import { ru_productList } from "./ru_product-list";
import { en_productList } from "./en_product-list";
import { fr_productList } from "./fr_product-list";

export const productsByLang: Record<"ru" | "en" | "fr", typeof ru_productList> = {
	ru: ru_productList,
	en: en_productList,
	fr: fr_productList,
};
