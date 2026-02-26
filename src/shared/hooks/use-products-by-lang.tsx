import { productsByLang } from "../data/products";
import { i18n } from "../i18n/i18n";

export function useProductsByLang() {
	const lang = i18n.getLanguage() as "ru" | "en" | "fr";
	return productsByLang[lang];
}
