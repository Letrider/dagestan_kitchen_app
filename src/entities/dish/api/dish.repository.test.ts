import { beforeEach, describe, expect, it, vi } from "vitest";
import { Dish } from "../model/dish";
import { fetchDishById, fetchDishes, fetchDishesByCategory } from "./dish.repository";

const dish = (overrides: Partial<Dish> = {}): Dish => ({
	id: "avar_hinkal",
	name: "Аварский хинкал",
	categories: ["traditional"],
	time: 60,
	img: "/images/food/hinkal-full.png",
	imgClass: "hinkal",
	steps: ["Приготовить"],
	ingredients: ["Мука"],
	rate: 5,
	persons: 4,
	size: "Большая порция",
	...overrides,
});

const jsonResponse = (body: unknown) =>
	new Response(JSON.stringify(body), {
		status: 200,
		headers: { "content-type": "application/json" },
	});

describe("dish repository offline cache", () => {
	beforeEach(() => {
		vi.restoreAllMocks();

		const values = new Map<string, string>();
		vi.stubGlobal("localStorage", {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => values.set(key, value),
			removeItem: (key: string) => values.delete(key),
			clear: () => values.clear(),
		});
	});

	it("returns cached dishes when the network is unavailable", async () => {
		vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(jsonResponse([dish()])));
		await fetchDishes(undefined, "ru");

		vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("offline")));

		await expect(fetchDishes(undefined, "ru")).resolves.toMatchObject([
			{ id: "avar_hinkal", name: "Аварский хинкал" },
		]);
	});

	it("applies filters and categories to cached dishes", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValueOnce(jsonResponse([
				dish(),
				dish({
					id: "chudu_with_pumpkin",
					name: "Чуду с тыквой",
					categories: ["chudu"],
					time: 30,
				}),
			])),
		);
		await fetchDishes(undefined, "ru");

		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));

		await expect(fetchDishes({ maxTime: 40 }, "ru")).resolves.toMatchObject([
			{ id: "chudu_with_pumpkin" },
		]);
		await expect(fetchDishesByCategory("chudu", undefined, "ru")).resolves.toMatchObject([
			{ id: "chudu_with_pumpkin" },
		]);
	});

	it("returns a cached dish by id", async () => {
		vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(jsonResponse(dish())));
		await fetchDishById("avar_hinkal", "ru");

		vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("offline")));

		await expect(fetchDishById("avar_hinkal", "ru")).resolves.toMatchObject({
			id: "avar_hinkal",
			persons: 4,
		});
	});
});
