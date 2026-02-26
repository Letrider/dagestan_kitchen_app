import { i18n } from "../../../shared/i18n/i18n";
import { Button } from "../../UI/Button/Button";
import s from "./DishTabs.module.scss";

interface Props {
	tab: "recipe" | "near";
	setTab: (tab: "recipe" | "near") => void;
}

export const DishTabs = ({ tab, setTab }: Props) => (
	<div className={s.tools}>
		<Button isActive={tab === "near"} onClick={() => setTab("near")}>
			{i18n.tabs.near}
		</Button>
		<Button isActive={tab === "recipe"} onClick={() => setTab("recipe")}>
			{i18n.tabs.recipe}
		</Button>
	</div>
);
