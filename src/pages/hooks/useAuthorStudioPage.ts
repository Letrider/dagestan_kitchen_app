import { useIonRouter, useIonViewWillEnter } from "@ionic/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { APP_ROUTES, buildAuthorDraftRoute } from "../../shared/constants/routes";
import {
	createAuthorDraft,
	fetchAuthorDrafts,
	type AuthorDraftSummary,
} from "../../shared/hooks/api/authors";
import { useAuth } from "../../shared/hooks/use-auth";
import { i18n } from "../../shared/i18n/i18n";

export const getAuthorStudioStatusLabel = (status: string) => {
	switch (status) {
		case "pending_review":
			return i18n.authorStudioStatusPending;
		case "needs_changes":
			return i18n.authorStudioStatusNeedsChanges;
		case "approved":
			return i18n.authorStudioStatusApproved;
		case "rejected":
			return i18n.authorStudioStatusRejected;
		default:
			return i18n.authorStudioStatusDraft;
	}
};

export const useAuthorStudioPage = () => {
	const router = useIonRouter();
	const { isGuest } = useAuth();
	const [drafts, setDrafts] = useState<AuthorDraftSummary[]>([]);
	const [draftName, setDraftName] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isCreating, setIsCreating] = useState(false);

	const loadDrafts = useCallback(async () => {
		if (isGuest) {
			router.push(APP_ROUTES.profile, "back", "replace");
			return;
		}

		setIsLoading(true);
		try {
			setDrafts(await fetchAuthorDrafts());
		} finally {
			setIsLoading(false);
		}
	}, [isGuest, router]);

	useEffect(() => {
		void loadDrafts();
	}, [loadDrafts]);

	useIonViewWillEnter(() => {
		void loadDrafts();
	});

	const sortedDrafts = useMemo(
		() => [...drafts].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
		[drafts],
	);

	const handleCreateDraft = useCallback(async () => {
		if (!draftName.trim()) {
			return;
		}

		setIsCreating(true);

		try {
			const createdDraft = await createAuthorDraft({
				name: draftName.trim(),
				categories: [],
				steps: [],
				ingredients: [],
			});
			setDrafts((prev) => [createdDraft, ...prev]);
			setDraftName("");
			router.push(buildAuthorDraftRoute(createdDraft.id), "forward");
		} finally {
			setIsCreating(false);
		}
	}, [draftName, router]);

	const handleClose = useCallback(() => {
		router.push(APP_ROUTES.profile, "back", "replace");
	}, [router]);

	const openDraft = useCallback(
		(draftId: string) => {
			router.push(buildAuthorDraftRoute(draftId), "forward");
		},
		[router],
	);

	return {
		draftName,
		setDraftName,
		isLoading,
		isCreating,
		sortedDrafts,
		handleCreateDraft,
		handleClose,
		openDraft,
	};
};
