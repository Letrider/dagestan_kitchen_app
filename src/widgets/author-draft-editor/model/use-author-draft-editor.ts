import { useIonRouter } from '@ionic/react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router';
import { APP_ROUTES } from '../../../shared/constants/routes';
import {
  fetchAuthorDraft,
  submitAuthorDraft,
  updateAuthorDraft,
  uploadAuthorRecipeImage,
  type AuthorDraft,
} from '../../../shared/hooks/api/authors';
import { getAuthoringErrorMessage } from '../../../shared/hooks/api/api-error-message';
import { useAuth } from '../../../shared/hooks/use-auth';
import { useI18nLanguage } from '../../../shared/hooks/use-i18n-language';
import { useRecipeImagePreview } from '../../../shared/hooks/use-recipe-image-preview';
import { i18n, LanguageNameMap } from '../../../shared/i18n/i18n';
import { Languages } from '../../../shared/types';
import { useNotifications } from '../../../shared/ui/notifications';
import {
  editableStatuses,
  emptyFormState,
  toFormState,
  toPayload,
  translationLanguages,
  type AuthorDraftEditorParams,
  type DraftFormState,
  type IngredientItem,
  type RecipeSize,
  type StepItem,
  type TranslationFields,
  type TranslationLanguage,
} from './draft-form';

export const useAuthorDraftEditor = () => {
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
  const [error, setError] = useState('');
  const [stepToDeleteId, setStepToDeleteId] = useState<string | null>(null);
  const [editorStep, setEditorStep] = useState(0);
  const editorSteps = [
    i18n.authorDraftStepBasics,
    i18n.authorDraftStepDetails,
    i18n.authorDraftStepCooking,
    i18n.authorDraftStepPhoto,
    i18n.authorDraftStepReview,
  ];
  const sizeOptions: Array<{ value: RecipeSize; label: string }> = useMemo(
    () => [
      { value: 'small', label: i18n.authorDraftSizeSmall },
      { value: 'medium', label: i18n.authorDraftSizeMedium },
      { value: 'large', label: i18n.authorDraftSizeLarge },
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
      router.push(APP_ROUTES.profile, 'back', 'replace');
      return;
    }

    setIsLoading(true);
    setError('');

    void fetchAuthorDraft(draftId)
      .then((item) => {
        setDraft(item);
        setForm(toFormState(item));
      })
      .catch((loadError) =>
        setError(
          getAuthoringErrorMessage(loadError, i18n.authorDraftLoadError),
        ),
      )
      .finally(() => setIsLoading(false));
  }, [draftId, isGuest, router]);

  const canEdit = useMemo(
    () => Boolean(draft?.status && editableStatuses.has(draft.status)),
    [draft?.status],
  );
  const { preview: imagePreviewUrl, failed: imagePreviewFailed } =
    useRecipeImagePreview(form.imageUrl);

  const updateField = (
    field: keyof Omit<DraftFormState, 'translations'>,
    value: string | string[],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateTranslationField = (
    language: TranslationLanguage,
    field: keyof TranslationFields,
    value: string,
  ) => {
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
      ingredients: prev.ingredients.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  };

  const updateStep = (id: string, patch: Partial<StepItem>) => {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  };

  const removeIngredient = (id: string) => {
    setForm((prev) => ({
      ...prev,
      ingredients:
        prev.ingredients.length > 1
          ? prev.ingredients.filter((item) => item.id !== id)
          : prev.ingredients,
    }));
  };

  const removeStep = (id: string) => {
    setForm((prev) => ({
      ...prev,
      steps:
        prev.steps.length > 1
          ? prev.steps.filter((item) => item.id !== id)
          : prev.steps,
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
    setError('');

    try {
      const uploaded = await uploadAuthorRecipeImage(file);
      updateField('imageUrl', uploaded.url);
      success(i18n.authorDraftImageUploaded);
    } catch (uploadError) {
      const message = getAuthoringErrorMessage(
        uploadError,
        i18n.authorDraftImageUploadError,
      );
      setError(message);
      showError(message);
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const saveDraft = async () => {
    setIsSaving(true);
    setError('');

    try {
      const saved = await updateAuthorDraft(draftId, toPayload(form));
      setDraft(saved);
      setForm(toFormState(saved));
      success(i18n.authorDraftSaved);
      return saved;
    } catch (saveError) {
      const message = getAuthoringErrorMessage(
        saveError,
        i18n.authorDraftSaveError,
      );
      setError(message);
      showError(message);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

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
      const message = getAuthoringErrorMessage(
        submitError,
        i18n.authorDraftSubmitError,
      );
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

    router.push(APP_ROUTES.authorStudio, 'back', 'replace');
  };

  return {
    draftId,
    draft,
    form,
    isLoading,
    isSaving,
    isSubmitting,
    isUploading,
    error,
    stepToDeleteId,
    setStepToDeleteId,
    editorStep,
    setEditorStep,
    editorSteps,
    sizeOptions,
    translationSections,
    canEdit,
    imagePreviewUrl,
    imagePreviewFailed,
    fileInputRef,
    updateField,
    updateTranslationField,
    toggleCategory,
    updateIngredient,
    updateStep,
    removeIngredient,
    requestRemoveStep,
    confirmRemoveStep,
    handleImageChange,
    saveDraft,
    handleSubmit,
    handleClose,
    setForm,
    currentLanguage,
  };
};

export type AuthorDraftEditorState = ReturnType<typeof useAuthorDraftEditor>;
