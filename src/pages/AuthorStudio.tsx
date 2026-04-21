import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { useEffect, useMemo, useState } from "react";
import { Header } from "../components/main";
import {
	createAuthorDraft,
	fetchAuthorDrafts,
	type AuthorDraftSummary,
} from "../shared/hooks/api/authors";
import { useAuth } from "../shared/hooks/use-auth";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";
import { i18n } from "../shared/i18n/i18n";
import s from "./AuthorStudio.module.scss";

const statusLabel = (status: string) => {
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

export const AuthorStudio = () => {
	const router = useIonRouter();
	const { isGuest } = useAuth();
	const { goBack } = useNavigateDish();
	const [drafts, setDrafts] = useState<AuthorDraftSummary[]>([]);
	const [draftName, setDraftName] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isCreating, setIsCreating] = useState(false);

	useEffect(() => {
		if (isGuest) {
			router.push("/profile", "back", "replace");
			return;
		}

		setIsLoading(true);
		void fetchAuthorDrafts()
			.then((items) => setDrafts(items))
			.finally(() => setIsLoading(false));
	}, [isGuest, router]);

	const sortedDrafts = useMemo(
		() => [...drafts].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
		[drafts],
	);

	const handleCreateDraft = async () => {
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
			router.push(`/author/drafts/${createdDraft.id}`, "forward");
		} finally {
			setIsCreating(false);
		}
	};

	return (
		<IonPage data-route="/author">
			<Header currentState="dish" title={i18n.authorStudioTitle} onExit={goBack} />
			<IonContent fullscreen scrollY>
				<div className={s.body}>
					<section className={s.hero}>
						<h1>{i18n.authorStudioTitle}</h1>
						<p>{i18n.authorStudioSubtitle}</p>
					</section>

					<section className={s.card}>
						<h2>{i18n.authorStudioNewDraft}</h2>
						<label className={s.field}>
							<span>{i18n.authorStudioDraftName}</span>
							<input
								value={draftName}
								onChange={(event) => setDraftName(event.target.value)}
								placeholder={i18n.authorStudioDraftNamePlaceholder}
							/>
						</label>
						<button
							type="button"
							className={s.primaryBtn}
							onClick={handleCreateDraft}
							disabled={isCreating || !draftName.trim()}
						>
							{isCreating ? i18n.authLoading : i18n.authorStudioCreateDraft}
						</button>
					</section>

					<section className={s.drafts}>
						{!isLoading && sortedDrafts.length === 0 && (
							<div className={s.emptyState}>
								<strong>{i18n.authorStudioEmptyTitle}</strong>
								<span>{i18n.authorStudioEmptyText}</span>
							</div>
						)}

						{sortedDrafts.map((draft) => (
							<button
								key={draft.id}
								type="button"
								className={s.draftCard}
								onClick={() => router.push(`/author/drafts/${draft.id}`, "forward")}
							>
								<div>
									<h2>{draft.name}</h2>
									<span>{new Date(draft.updatedAt).toLocaleDateString()}</span>
								</div>
								<b>{statusLabel(draft.status)}</b>
							</button>
						))}
					</section>
				</div>
			</IonContent>
		</IonPage>
	);
};
