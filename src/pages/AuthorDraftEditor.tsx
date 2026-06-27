import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { Header } from "../components/main";
import { APP_ROUTES } from "../shared/constants/routes";
import {
	type DraftTranslations,
	fetchAuthorDraft,
	submitAuthorDraft,
	updateAuthorDraft,
	uploadAuthorRecipeImage,
	type AuthorDraft,
	type UpdateAuthorDraftPayload,
} from "../shared/hooks/api/authors";
import { getAuthoringErrorMessage } from "../shared/hooks/api/api-error-message";
import { buildApiUrl } from "../shared/hooks/api/api-url";
import { useAuth } from "../shared/hooks/use-auth";
import { useI18nLanguage } from "../shared/hooks/use-i18n-language";
import { i18n, LanguageNameMap } from "../shared/i18n/i18n";
import { approvedRecipeCategories, localizeCategoryLabel } from "../shared/utils/dish-localization";
import { Languages } from "../shared/types";
import { useNotifications } from "../shared/ui/notifications";
import s from "./AuthorDraftEditor.module.scss";

type AuthorDraftEditorParams = {
	draftId: string;
};

type IngredientItem = {
	id: string;
	name: string;
	amount: string;
	unit: string;
};

type StepItem = {
	id: string;
	text: string;
	seconds: string;
};

type TranslationLanguage = "en" | "fr";

type TranslationFields = {
	name: string;
	info: string;
	ingredientsText: string;
	stepsText: string;
};

type DraftFormState = {
	name: string;
	info: string;
	categories: string[];
	ingredients: IngredientItem[];
	steps: StepItem[];
	timeText: string;
	personsText: string;
	size: RecipeSize;
	orderPhraseRu: string;
	imageUrl: string;
	translations: Record<TranslationLanguage, TranslationFields>;
};

type RecipeSize = "small" | "medium" | "large";

const editableStatuses = new Set(["draft", "needs_changes"]);
const units = ["г", "кг", "мл", "л", "шт.", "ст. л.", "ч. л.", "по вкусу"];
const translationLanguages: TranslationLanguage[] = ["en", "fr"];

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const onlyDigits = (value: string) => value.replace(/\D/g, "");
const parseMultilineList = (value: string) =>
	value
		.split("\n")
		.map((item) => item.trim())
		.filter(Boolean);

const formatMultilineList = (items?: string[]) => (items ?? []).join("\n");

const parsePositiveInt = (value: string) => {
	const digits = onlyDigits(value);

	if (!digits) {
		return undefined;
	}

	const parsed = Number.parseInt(digits, 10);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

const parseIngredient = (value: string): IngredientItem => {
	const [rawName = "", rawRest = ""] = value.split(" - ");
	const restParts = rawRest.trim().split(" ").filter(Boolean);
	const amount = restParts[0] ?? "";
	const unit = restParts.slice(1).join(" ");

	return {
		id: createId(),
		name: rawName.trim(),
		amount,
		unit,
	};
};

const formatIngredient = (item: IngredientItem) => {
	const name = item.name.trim();
	const amount = item.amount.trim();
	const unit = item.unit.trim();

	if (!name) {
		return "";
	}

	const quantity = [amount, unit].filter(Boolean).join(" ");
	return quantity ? `${name} - ${quantity}` : name;
};

const toAbsoluteImageUrl = (value: string) => {
	if (!value) {
		return "";
	}

	if (/^https?:\/\//.test(value) || value.startsWith("data:")) {
		return value;
	}

	return buildApiUrl(value);
};

const emptyTranslationFields = (): TranslationFields => ({
	name: "",
	info: "",
	ingredientsText: "",
	stepsText: "",
});

const toTranslationFormState = (translations?: DraftTranslations | null): Record<TranslationLanguage, TranslationFields> => ({
	en: {
		name: translations?.en?.name ?? "",
		info: translations?.en?.info ?? "",
		ingredientsText: formatMultilineList(translations?.en?.ingredients),
		stepsText: formatMultilineList(translations?.en?.steps),
	},
	fr: {
		name: translations?.fr?.name ?? "",
		info: translations?.fr?.info ?? "",
		ingredientsText: formatMultilineList(translations?.fr?.ingredients),
		stepsText: formatMultilineList(translations?.fr?.steps),
	},
});

const toDraftTranslationsPayload = (translations: Record<TranslationLanguage, TranslationFields>): DraftTranslations | undefined => {
	const normalizedTranslations = translationLanguages.reduce<DraftTranslations>((acc, language) => {
		const translation = translations[language];
		const name = translation.name.trim();
		const info = translation.info.trim();
		const ingredients = parseMultilineList(translation.ingredientsText);
		const steps = parseMultilineList(translation.stepsText);

		if (!name && !info && ingredients.length === 0 && steps.length === 0) {
			return acc;
		}

		acc[language] = {
			name: name || undefined,
			info: info || undefined,
			ingredients,
			steps,
		};

		return acc;
	}, {});

	return Object.keys(normalizedTranslations).length > 0 ? normalizedTranslations : undefined;
};

const toFormState = (draft: AuthorDraft): DraftFormState => ({
	name: draft.name ?? "",
	info: draft.info ?? "",
	categories: draft.categories ?? [],
	ingredients: draft.ingredients?.length ? draft.ingredients.map(parseIngredient) : [parseIngredient("")],
	steps: draft.steps?.length
		? draft.steps.map((step, index) => ({
			id: createId(),
			text: step,
			seconds: draft.stepSeconds?.[index] ? String(draft.stepSeconds[index]) : "",
		}))
		: [{ id: createId(), text: "", seconds: "" }],
	timeText: draft.time ? String(draft.time) : "",
	personsText: draft.persons ? String(draft.persons) : "",
	size: (draft.size as RecipeSize) || "medium",
	orderPhraseRu: draft.orderPhraseRu ?? "",
	imageUrl: draft.imageUrl ?? "",
	translations: toTranslationFormState(draft.translations),
});

const toPayload = (form: DraftFormState): UpdateAuthorDraftPayload => ({
	name: form.name.trim(),
	info: form.info.trim() || undefined,
	categories: form.categories,
	ingredients: form.ingredients.map(formatIngredient).filter(Boolean),
	steps: form.steps.map((item) => item.text.trim()).filter(Boolean),
	stepSeconds: form.steps
		.map((item) => parsePositiveInt(item.seconds))
		.filter((item): item is number => Boolean(item)),
	time: parsePositiveInt(form.timeText),
	persons: parsePositiveInt(form.personsText),
	size: form.size,
	orderPhraseRu: form.orderPhraseRu.trim() || undefined,
	imageUrl: form.imageUrl.trim() || undefined,
	imgClass: "Traditional_FULL",
	translations: toDraftTranslationsPayload(form.translations),
});

const emptyFormState: DraftFormState = {
	name: "",
	info: "",
	categories: [],
	ingredients: [parseIngredient("")],
	steps: [{ id: createId(), text: "", seconds: "" }],
	timeText: "",
	personsText: "",
	size: "medium",
	orderPhraseRu: "",
	imageUrl: "",
	translations: {
		en: emptyTranslationFields(),
		fr: emptyTranslationFields(),
	},
};

export const AuthorDraftEditor = () => {
	const currentLanguage = useI18nLanguage();
	const { draftId } = useParams<AuthorDraftEditorParams>();
	const router = useIonRouter();
	const { isGuest } = useAuth();
	const { success, error: showError } = useNotifications();
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const [draft, setDraft] = useState<AuthorDraft | null>(null);
	const [form, setForm] = useState<DraftFormState>(emptyFormState);
	const [isLoading, setIsLoading] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [error, setError] = useState("");
	const [stepToDeleteId, setStepToDeleteId] = useState<string | null>(null);
	const sizeOptions: Array<{ value: RecipeSize; label: string }> = useMemo(
		() => [
			{ value: "small", label: i18n.authorDraftSizeSmall },
			{ value: "medium", label: i18n.authorDraftSizeMedium },
			{ value: "large", label: i18n.authorDraftSizeLarge },
		],
		[currentLanguage],
	);
	const translationSections = useMemo(
		() =>
			translationLanguages.map((language) => ({
				language,
				title: LanguageNameMap[language as Languages](),
			})),
		[currentLanguage],
	);

	useEffect(() => {
		if (isGuest) {
			router.push(APP_ROUTES.profile, "back", "replace");
			return;
		}

		setIsLoading(true);
		setError("");

		void fetchAuthorDraft(draftId)
			.then((item) => {
				setDraft(item);
				setForm(toFormState(item));
			})
			.catch((loadError) => setError(getAuthoringErrorMessage(loadError, i18n.authorDraftLoadError)))
			.finally(() => setIsLoading(false));
	}, [draftId, isGuest, router]);

	const canEdit = useMemo(() => Boolean(draft?.status && editableStatuses.has(draft.status)), [draft?.status]);
	const imagePreviewUrl = useMemo(() => toAbsoluteImageUrl(form.imageUrl), [form.imageUrl]);

	const updateField = (field: keyof Omit<DraftFormState, "translations">, value: string | string[]) => {
		setForm((prev) => ({ ...prev, [field]: value }));
	};

	const updateTranslationField = (language: TranslationLanguage, field: keyof TranslationFields, value: string) => {
		setForm((prev) => ({
			...prev,
			translations: {
				...prev.translations,
				[language]: {
					...prev.translations[language],
					[field]: value,
				},
			},
		}));
	};

	const toggleCategory = (category: string) => {
		if (!canEdit) {
			return;
		}

		setForm((prev) => ({
			...prev,
			categories: prev.categories.includes(category)
				? prev.categories.filter((item) => item !== category)
				: [...prev.categories, category],
		}));
	};

	const updateIngredient = (id: string, patch: Partial<IngredientItem>) => {
		setForm((prev) => ({
			...prev,
			ingredients: prev.ingredients.map((item) => (item.id === id ? { ...item, ...patch } : item)),
		}));
	};

	const updateStep = (id: string, patch: Partial<StepItem>) => {
		setForm((prev) => ({
			...prev,
			steps: prev.steps.map((item) => (item.id === id ? { ...item, ...patch } : item)),
		}));
	};

	const removeIngredient = (id: string) => {
		setForm((prev) => ({
			...prev,
			ingredients: prev.ingredients.length > 1 ? prev.ingredients.filter((item) => item.id !== id) : prev.ingredients,
		}));
	};

	const removeStep = (id: string) => {
		setForm((prev) => ({
			...prev,
			steps: prev.steps.length > 1 ? prev.steps.filter((item) => item.id !== id) : prev.steps,
		}));
	};

	const requestRemoveStep = (id: string) => {
		if (!canEdit || form.steps.length <= 1) {
			return;
		}

		setStepToDeleteId(id);
	};

	const confirmRemoveStep = () => {
		if (stepToDeleteId) {
			removeStep(stepToDeleteId);
		}

		setStepToDeleteId(null);
	};

	const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (!file) {
			return;
		}

		setIsUploading(true);
		setError("");

		try {
			const uploaded = await uploadAuthorRecipeImage(file);
			updateField("imageUrl", uploaded.url);
			success(i18n.authorDraftImageUploaded);
		} catch (uploadError) {
			const message = getAuthoringErrorMessage(uploadError, i18n.authorDraftImageUploadError);
			setError(message);
			showError(message);
		} finally {
			setIsUploading(false);
			event.target.value = "";
		}
	};

	const saveDraft = async () => {
		setIsSaving(true);
		setError("");

		try {
			const saved = await updateAuthorDraft(draftId, toPayload(form));
			setDraft(saved);
			setForm(toFormState(saved));
			success(i18n.authorDraftSaved);
			return saved;
		} catch (saveError) {
			const message = getAuthoringErrorMessage(saveError, i18n.authorDraftSaveError);
			setError(message);
			showError(message);
			return null;
		} finally {
			setIsSaving(false);
		}
	};

	const handleSubmit = async () => {
		setIsSubmitting(true);
		setError("");

		try {
			const saved = await saveDraft();

			if (!saved) {
				return;
			}

			const submitted = await submitAuthorDraft(draftId);
			setDraft(submitted);
			setForm(toFormState(submitted));
			success(i18n.authorDraftSubmitted);
		} catch (submitError) {
			const message = getAuthoringErrorMessage(submitError, i18n.authorDraftSubmitError);
			setError(message);
			showError(message);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleClose = () => {
		if (router.canGoBack()) {
			router.goBack();
			return;
		}

		router.push(APP_ROUTES.authorStudio, "back", "replace");
	};

	return (
		<IonPage data-route={`/author/drafts/${draftId}`}>
			<Header currentState="dish" title={i18n.authorDraftEditorTitle} onExit={handleClose} />
			<IonContent fullscreen scrollY>
				<div className={s.body}>
					<section className={s.hero}>
						<h1>{form.name || i18n.authorDraftEditorTitle}</h1>
						<p>{i18n.authorDraftEditorSubtitle}</p>
						{draft?.status && <b>{draft.status}</b>}
					</section>

					{isLoading ? (
						<div className={s.state}>{i18n.authLoading}</div>
					) : (
						<form className={s.form} onSubmit={(event) => event.preventDefault()}>
							{error && <div className={s.error}>{error}</div>}
							{draft?.moderatorComment && (
								<div className={s.comment}>
									<strong>{i18n.authorDraftModeratorComment}</strong>
									<span>{draft.moderatorComment}</span>
								</div>
							)}

							<label className={s.field}>
								<span>{i18n.authorStudioDraftName}</span>
								<input
									value={form.name}
									onChange={(event) => updateField("name", event.target.value)}
									disabled={!canEdit}
								/>
							</label>

							<label className={s.field}>
								<span>{i18n.authorDraftInfo}</span>
								<textarea
									value={form.info}
									onChange={(event) => updateField("info", event.target.value)}
									disabled={!canEdit}
									rows={4}
								/>
							</label>

							<section className={s.section}>
								<div className={s.sectionHead}>
									<h2>{i18n.authorDraftTranslationsTitle}</h2>
									<p>{i18n.authorDraftTranslationsSubtitle}</p>
								</div>
								<div className={s.translationGrid}>
									{translationSections.map(({ language, title }) => {
										const translation = form.translations[language];

										return (
											<div key={language} className={s.translationCard}>
												<div className={s.translationTitle}>{title}</div>
												<label className={s.field}>
													<span>{i18n.authorDraftTranslationName}</span>
													<input
														value={translation.name}
														onChange={(event) => updateTranslationField(language, "name", event.target.value)}
														disabled={!canEdit}
														placeholder={i18n.authorDraftTranslationNamePlaceholder}
													/>
												</label>
												<label className={s.field}>
													<span>{i18n.authorDraftTranslationInfo}</span>
													<textarea
														value={translation.info}
														onChange={(event) => updateTranslationField(language, "info", event.target.value)}
														disabled={!canEdit}
														rows={3}
														placeholder={i18n.authorDraftTranslationInfoPlaceholder}
													/>
												</label>
												<label className={s.field}>
													<span>{i18n.authorDraftTranslationIngredients}</span>
													<textarea
														value={translation.ingredientsText}
														onChange={(event) => updateTranslationField(language, "ingredientsText", event.target.value)}
														disabled={!canEdit}
														rows={5}
														placeholder={i18n.authorDraftTranslationIngredientsPlaceholder}
													/>
												</label>
												<label className={s.field}>
													<span>{i18n.authorDraftTranslationSteps}</span>
													<textarea
														value={translation.stepsText}
														onChange={(event) => updateTranslationField(language, "stepsText", event.target.value)}
														disabled={!canEdit}
														rows={5}
														placeholder={i18n.authorDraftTranslationStepsPlaceholder}
													/>
												</label>
											</div>
										);
									})}
								</div>
							</section>

							<section className={s.section}>
								<div className={s.sectionHead}>
									<h2>{i18n.authorDraftCategories}</h2>
									<p>{i18n.authorDraftCategoriesApprovedHint}</p>
								</div>
								<div className={s.chips}>
									{approvedRecipeCategories.map((category) => (
										<button
											key={category}
											type="button"
											className={form.categories.includes(category) ? s.chipActive : s.chip}
											onClick={() => toggleCategory(category)}
											disabled={!canEdit}
										>
											{localizeCategoryLabel(category)}
										</button>
									))}
								</div>
							</section>

							<div className={s.grid}>
								<label className={s.field}>
									<span>{i18n.authorDraftTime}</span>
									<input
										type="number"
										inputMode="numeric"
										min="1"
										pattern="[0-9]*"
										value={form.timeText}
										onChange={(event) => updateField("timeText", onlyDigits(event.target.value))}
										disabled={!canEdit}
									/>
								</label>
								<label className={s.field}>
									<span>{i18n.authorDraftPersons}</span>
									<input
										type="number"
										inputMode="numeric"
										min="1"
										pattern="[0-9]*"
										value={form.personsText}
										onChange={(event) => updateField("personsText", onlyDigits(event.target.value))}
										disabled={!canEdit}
										placeholder={i18n.authorDraftPersonsHint}
									/>
								</label>
							</div>

							<section className={s.section}>
								<div className={s.sectionHead}>
									<h2>{i18n.authorDraftSize}</h2>
									<p>{i18n.authorDraftSizeHint}</p>
								</div>
								<div className={s.segmented}>
									{sizeOptions.map((option) => (
										<button
											key={option.value}
											type="button"
											className={form.size === option.value ? s.segmentActive : s.segment}
											onClick={() => updateField("size", option.value)}
											disabled={!canEdit}
										>
											{option.label}
										</button>
									))}
								</div>
							</section>

							<section className={s.section}>
								<div className={s.sectionHead}>
									<h2>{i18n.authorDraftIngredients}</h2>
									<p>{i18n.authorDraftIngredientsHint}</p>
								</div>
								<div className={s.list}>
									{form.ingredients.map((ingredient, index) => (
										<div key={ingredient.id} className={s.ingredientRow}>
											<div className={s.itemBadge}>{index + 1}</div>
											<label className={`${s.compactField} ${s.ingredientNameField}`}>
												<span>{i18n.authorDraftIngredientName}</span>
												<input
													value={ingredient.name}
													onChange={(event) => updateIngredient(ingredient.id, { name: event.target.value })}
													disabled={!canEdit}
													placeholder={`${i18n.authorDraftIngredientName} ${index + 1}`}
												/>
											</label>
											<label className={`${s.compactField} ${s.ingredientAmountField}`}>
												<span>{i18n.authorDraftIngredientAmount}</span>
												<input
													type="number"
													inputMode="decimal"
													min="0"
													value={ingredient.amount}
													onChange={(event) => updateIngredient(ingredient.id, { amount: event.target.value.replace(/[^\d.,]/g, "") })}
													disabled={!canEdit}
													placeholder="0"
												/>
											</label>
											<label className={`${s.compactField} ${s.ingredientUnitField}`}>
												<span>{i18n.authorDraftIngredientUnit}</span>
												<select
													value={ingredient.unit}
													onChange={(event) => updateIngredient(ingredient.id, { unit: event.target.value })}
													disabled={!canEdit}
												>
													<option value="">{i18n.authorDraftIngredientUnit}</option>
													{units.map((unit) => (
														<option key={unit} value={unit}>
															{unit}
														</option>
													))}
												</select>
											</label>
											<button
												type="button"
												className={s.removeBtn}
												onClick={() => removeIngredient(ingredient.id)}
												disabled={!canEdit || form.ingredients.length <= 1}
											>
												{i18n.authorDraftRemove}
											</button>
										</div>
									))}
								</div>
								<button
									type="button"
									className={s.addBtn}
									onClick={() => setForm((prev) => ({ ...prev, ingredients: [...prev.ingredients, parseIngredient("")] }))}
									disabled={!canEdit}
								>
									{i18n.authorDraftAddIngredient}
								</button>
							</section>

							<section className={s.section}>
								<div className={s.sectionHead}>
									<h2>{i18n.authorDraftSteps}</h2>
									<p>{i18n.authorDraftStepsHint}</p>
								</div>
								<div className={s.list}>
									{form.steps.map((step, index) => (
										<div key={step.id} className={s.stepRow}>
											<div className={s.itemBadge}>{index + 1}</div>
											<label className={`${s.compactField} ${s.stepTextField}`}>
												<span>{i18n.authorDraftStepText}</span>
												<textarea
													value={step.text}
													onChange={(event) => updateStep(step.id, { text: event.target.value })}
													disabled={!canEdit}
													rows={3}
													placeholder={i18n.authorDraftStepText}
												/>
											</label>
											<label className={`${s.compactField} ${s.stepTimeField}`}>
												<span>{i18n.authorDraftStepSecondsShort}</span>
												<input
													type="number"
													inputMode="numeric"
													min="1"
													pattern="[0-9]*"
													value={step.seconds}
													onChange={(event) => updateStep(step.id, { seconds: onlyDigits(event.target.value) })}
													disabled={!canEdit}
												/>
											</label>
											<button
												type="button"
												className={s.removeBtn}
												onClick={() => requestRemoveStep(step.id)}
												disabled={!canEdit || form.steps.length <= 1}
											>
												{i18n.authorDraftRemove}
											</button>
										</div>
									))}
								</div>
								<button
									type="button"
									className={s.addBtn}
									onClick={() => setForm((prev) => ({ ...prev, steps: [...prev.steps, { id: createId(), text: "", seconds: "" }] }))}
									disabled={!canEdit}
								>
									{i18n.authorDraftAddStep}
								</button>
							</section>

							<label className={s.field}>
								<span>{i18n.authorDraftOrderPhrase}</span>
								<input
									value={form.orderPhraseRu}
									onChange={(event) => updateField("orderPhraseRu", event.target.value)}
									disabled={!canEdit}
								/>
							</label>

							<section className={s.section}>
								<div className={imagePreviewUrl ? s.uploadAreaWithImage : s.uploadArea}>
									{imagePreviewUrl ? (
										<img className={s.previewImage} src={imagePreviewUrl} alt="" />
									) : (
										<div className={s.uploadPlaceholder}>
											<strong>{i18n.authorDraftPhoto}</strong>
											<span>{i18n.authorDraftPhotoHint}</span>
										</div>
									)}
									<input
										ref={fileInputRef}
										className={s.fileInput}
										type="file"
										accept="image/*"
										onChange={handleImageChange}
										disabled={!canEdit || isUploading}
									/>
								</div>
								<button
									type="button"
									className={s.uploadBtn}
									onClick={() => fileInputRef.current?.click()}
									disabled={!canEdit || isUploading}
								>
									{isUploading ? i18n.profileSaving : i18n.authorDraftChoosePhoto}
								</button>
							</section>

							<div className={s.actions}>
								<button type="button" className={s.secondaryBtn} onClick={handleClose}>
									{i18n.cookModePrevious}
								</button>
								<button type="button" className={s.primaryBtn} onClick={saveDraft} disabled={!canEdit || isSaving}>
									{isSaving ? i18n.profileSaving : i18n.profileSave}
								</button>
								<button type="button" className={s.submitBtn} onClick={handleSubmit} disabled={!canEdit || isSaving || isSubmitting}>
									{isSubmitting ? i18n.profileSaving : i18n.authorDraftSubmit}
								</button>
							</div>
						</form>
					)}
				</div>
			</IonContent>
			{stepToDeleteId && (
				<div className={s.confirmOverlay} role="presentation" onClick={() => setStepToDeleteId(null)}>
					<div className={s.confirmCard} role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
						<h2>{i18n.authorDraftDeleteStepTitle}</h2>
						<p>{i18n.authorDraftDeleteStepText}</p>
						<div className={s.confirmActions}>
							<button type="button" className={s.confirmCancel} onClick={() => setStepToDeleteId(null)}>
								{i18n.authorDraftDeleteStepCancel}
							</button>
							<button type="button" className={s.confirmDelete} onClick={confirmRemoveStep}>
								{i18n.authorDraftDeleteStepConfirm}
							</button>
						</div>
					</div>
				</div>
			)}
		</IonPage>
	);
};
