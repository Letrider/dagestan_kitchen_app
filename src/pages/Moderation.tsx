import { IonContent, IonPage, useIonRouter } from "@ionic/react";
import { useEffect, useMemo, useState } from "react";
import { Header } from "../components/main";
import {
	fetchModerationQueue,
	reviewModerationDraft,
	type ModerationQueueItem,
	type RecipeDraftStatus,
	type RecipeModerationAction,
} from "../shared/hooks/api/authors";
import { useAuth } from "../shared/hooks/use-auth";
import { useNavigateDish } from "../shared/hooks/use-navigate-dish";
import { i18n } from "../shared/i18n/i18n";
import s from "./Moderation.module.scss";

type ModerationFilter = Extract<
	RecipeDraftStatus,
	"pending_review" | "needs_changes" | "approved" | "rejected"
>;

type ReviewActionConfig = {
	action: RecipeModerationAction;
	label: string;
	className?: string;
	defaultComment: string;
};

const statusLabel = (status: RecipeDraftStatus) => {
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

const formatDate = (value?: string | null) => {
	if (!value) {
		return "—";
	}

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "—";
	}

	return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
	})}`;
};

export const Moderation = () => {
	const router = useIonRouter();
	const { user, isGuest } = useAuth();
	const { goBack } = useNavigateDish();
	const [activeFilter, setActiveFilter] = useState<ModerationFilter>("pending_review");
	const [queue, setQueue] = useState<ModerationQueueItem[]>([]);
	const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
	const [moderatorComment, setModeratorComment] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const moderationFilters: Array<{ value: ModerationFilter; label: string }> = [
		{ value: "pending_review", label: i18n.authorStudioStatusPending },
		{ value: "needs_changes", label: i18n.authorStudioStatusNeedsChanges },
		{ value: "approved", label: i18n.authorStudioStatusApproved },
		{ value: "rejected", label: i18n.authorStudioStatusRejected },
	];
	const reviewActions: ReviewActionConfig[] = [
		{
			action: "approved",
			label: i18n.moderationApprove,
			className: s.approveBtn,
			defaultComment: i18n.moderationApproveDefaultComment,
		},
		{
			action: "needs_changes",
			label: i18n.moderationNeedsChanges,
			className: s.needsChangesBtn,
			defaultComment: i18n.moderationNeedsChangesDefaultComment,
		},
		{
			action: "rejected",
			label: i18n.moderationReject,
			className: s.rejectBtn,
			defaultComment: i18n.moderationRejectDefaultComment,
		},
	];

	useEffect(() => {
		if (isGuest || !user?.canModerate) {
			router.push("/profile", "back", "replace");
		}
	}, [isGuest, router, user?.canModerate]);

	useEffect(() => {
		if (isGuest || !user?.canModerate) {
			return;
		}

		let isMounted = true;
		setIsLoading(true);
		setError("");
		setNotice("");

		void fetchModerationQueue(activeFilter)
			.then((items) => {
				if (!isMounted) {
					return;
				}

				setQueue(items);
				setSelectedDraftId((currentSelectedId) => {
					if (currentSelectedId && items.some((item) => item.id === currentSelectedId)) {
						return currentSelectedId;
					}

					return items[0]?.id ?? null;
				});
			})
			.catch(() => {
				if (isMounted) {
					setError(i18n.moderationLoadError);
				}
			})
			.finally(() => {
				if (isMounted) {
					setIsLoading(false);
				}
			});

		return () => {
			isMounted = false;
		};
	}, [activeFilter, isGuest, user?.canModerate]);

	const selectedDraft = useMemo(
		() => queue.find((item) => item.id === selectedDraftId) ?? null,
		[queue, selectedDraftId],
	);
	const ingredients = selectedDraft?.ingredients ?? [];
	const steps = selectedDraft?.steps ?? [];

	useEffect(() => {
		setModeratorComment(selectedDraft?.moderatorComment ?? "");
	}, [selectedDraft?.id, selectedDraft?.moderatorComment]);

	const canReview = activeFilter === "pending_review" && Boolean(selectedDraft);

	const handleReview = async (config: ReviewActionConfig) => {
		if (!selectedDraft || !canReview) {
			return;
		}

		setIsSubmitting(true);
		setError("");
		setNotice("");

		try {
			const nextDraft = await reviewModerationDraft(selectedDraft.id, {
				action: config.action,
				comment: moderatorComment.trim() || config.defaultComment,
			});
			const remainingQueue = queue.filter((item) => item.id !== selectedDraft.id);

			setQueue(remainingQueue);
			setSelectedDraftId((currentSelectedId) => {
				if (currentSelectedId !== selectedDraft.id) {
					return currentSelectedId;
				}

				return remainingQueue[0]?.id ?? null;
			});
			setModeratorComment("");
			setNotice(
				config.action === "approved"
					? i18n.moderationApprovedNotice
					: config.action === "needs_changes"
						? i18n.moderationNeedsChangesNotice
						: i18n.moderationRejectedNotice,
			);

			if (nextDraft.status !== config.action) {
				setError(i18n.moderationReviewError);
			}
		} catch {
			setError(i18n.moderationReviewError);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<IonPage data-route="/moderation">
			<Header currentState="dish" title={i18n.moderationTitle} onExit={() => goBack("/profile", true)} />
			<IonContent fullscreen scrollY>
				<div className={s.body}>
					<section className={s.hero}>
						<h1>{i18n.moderationTitle}</h1>
						<p>{i18n.moderationSubtitle}</p>
					</section>

					<section className={s.filters}>
						{moderationFilters.map((filter) => (
							<button
								key={filter.value}
								type="button"
								className={filter.value === activeFilter ? s.filterBtnActive : s.filterBtn}
								onClick={() => setActiveFilter(filter.value)}
								disabled={isLoading || isSubmitting}
							>
								{filter.label}
							</button>
						))}
					</section>

					{error && <div className={s.errorBox}>{error}</div>}
					{notice && <div className={s.noticeBox}>{notice}</div>}

					<div className={s.layout}>
						<section className={s.queueColumn}>
							<div className={s.sectionTitle}>{i18n.moderationQueueTitle}</div>
							{!isLoading && queue.length === 0 && (
								<div className={s.emptyState}>
									<strong>{i18n.moderationEmptyTitle}</strong>
									<span>{i18n.moderationEmptyText}</span>
								</div>
							)}

							{queue.map((draft) => (
								<button
									key={draft.id}
									type="button"
									className={draft.id === selectedDraftId ? s.queueCardActive : s.queueCard}
									onClick={() => setSelectedDraftId(draft.id)}
								>
									<div className={s.queueCardHead}>
										<strong>{draft.name}</strong>
										<b>{statusLabel(draft.status)}</b>
									</div>
									<span>{draft.author.displayName}</span>
									<small>{formatDate(draft.submittedAt ?? draft.updatedAt)}</small>
								</button>
							))}
						</section>

						<section className={s.detailsColumn}>
							<div className={s.sectionTitle}>{i18n.moderationDetailsTitle}</div>
							{selectedDraft ? (
								<div className={s.detailCard}>
									<div className={s.detailHeader}>
										<div>
											<h2>{selectedDraft.name}</h2>
											<p>{selectedDraft.author.displayName}</p>
										</div>
										<span className={s.statusPill}>{statusLabel(selectedDraft.status)}</span>
									</div>

									<div className={s.metaGrid}>
										<div className={s.metaItem}>
											<span>{i18n.moderationSubmittedAt}</span>
											<strong>{formatDate(selectedDraft.submittedAt ?? selectedDraft.updatedAt)}</strong>
										</div>
										<div className={s.metaItem}>
											<span>{i18n.authorDraftTime}</span>
											<strong>{selectedDraft.time ? `${selectedDraft.time} ${i18n.minute}` : "—"}</strong>
										</div>
										<div className={s.metaItem}>
											<span>{i18n.authorDraftPersons}</span>
											<strong>{selectedDraft.persons ?? "—"}</strong>
										</div>
										<div className={s.metaItem}>
											<span>{i18n.authorDraftSize}</span>
											<strong>{selectedDraft.size ?? "—"}</strong>
										</div>
									</div>

									{selectedDraft.info && (
										<section className={s.contentSection}>
											<h3>{i18n.authorDraftInfo}</h3>
											<p>{selectedDraft.info}</p>
										</section>
									)}

									{selectedDraft.categories && selectedDraft.categories.length > 0 && (
										<section className={s.contentSection}>
											<h3>{i18n.authorDraftCategories}</h3>
											<div className={s.tags}>
												{selectedDraft.categories.map((category) => (
													<span key={category} className={s.tag}>
														{category}
													</span>
												))}
											</div>
										</section>
									)}

									<section className={s.contentSection}>
										<h3>{i18n.authorDraftIngredients}</h3>
										<ul className={s.contentList}>
											{ingredients.map((ingredient, index) => (
												<li key={`${selectedDraft.id}-ingredient-${index}`}>{ingredient}</li>
											))}
										</ul>
									</section>

									<section className={s.contentSection}>
										<h3>{i18n.authorDraftSteps}</h3>
										<ol className={s.contentList}>
											{steps.map((step, index) => (
												<li key={`${selectedDraft.id}-step-${index}`}>
													<span>{step}</span>
													{selectedDraft.stepSeconds?.[index] ? (
														<small>
															{selectedDraft.stepSeconds[index]} {i18n.authorDraftStepSecondsShort}
														</small>
													) : null}
												</li>
											))}
										</ol>
									</section>

									{selectedDraft.orderPhraseRu && (
										<section className={s.contentSection}>
											<h3>{i18n.authorDraftOrderPhrase}</h3>
											<p>{selectedDraft.orderPhraseRu}</p>
										</section>
									)}

									<section className={s.contentSection}>
										<h3>{i18n.moderationHistoryTitle}</h3>
										{selectedDraft.moderationEvents.length > 0 ? (
											<div className={s.historyList}>
												{selectedDraft.moderationEvents.map((event) => (
													<div key={event.id} className={s.historyCard}>
														<div className={s.historyHead}>
															<strong>{statusLabel(event.action === "submitted" ? "pending_review" : event.action)}</strong>
															<small>{formatDate(event.createdAt)}</small>
														</div>
														{event.comment && <p>{event.comment}</p>}
													</div>
												))}
											</div>
										) : (
											<p className={s.mutedText}>{i18n.moderationHistoryEmpty}</p>
										)}
									</section>

									{canReview && (
										<section className={s.reviewCard}>
											<label className={s.commentField}>
												<span>{i18n.moderationCommentLabel}</span>
												<textarea
													value={moderatorComment}
													onChange={(event) => setModeratorComment(event.target.value)}
													placeholder={i18n.moderationCommentPlaceholder}
													rows={4}
													disabled={isSubmitting}
												/>
											</label>

											<div className={s.actionRow}>
												{reviewActions.map((action) => (
													<button
														key={action.action}
														type="button"
														className={action.className ?? ""}
														onClick={() => void handleReview(action)}
														disabled={isSubmitting}
													>
														{isSubmitting ? i18n.profileSaving : action.label}
													</button>
												))}
											</div>
										</section>
									)}
								</div>
							) : (
								<div className={s.emptyState}>
									<strong>{i18n.moderationSelectTitle}</strong>
									<span>{i18n.moderationSelectText}</span>
								</div>
							)}
						</section>
					</div>
				</div>
			</IonContent>
		</IonPage>
	);
};
