import { i18n } from '../../../shared/i18n/i18n';
import type { AuthorDraftEditorState } from '../model/use-author-draft-editor';
import s from './AuthorDraftEditor.module.scss';

type Props = {
  editor: AuthorDraftEditorState;
};

export const DraftPhotoStep = ({ editor }: Props) => {
  const {
    isUploading,
    editorStep,
    canEdit,
    imagePreviewUrl,
    imagePreviewFailed,
    fileInputRef,
    handleImageChange,
  } = editor;

  return (
    <div hidden={editorStep !== 3} className={s.stepPanel}>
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
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            disabled={!canEdit || isUploading}
          />
        </div>
        {imagePreviewFailed && (
          <p role="alert">{i18n.authorDraftImagePreviewError}</p>
        )}
        <button
          type="button"
          className={s.uploadBtn}
          onClick={() => fileInputRef.current?.click()}
          disabled={!canEdit || isUploading}
        >
          {isUploading ? i18n.profileSaving : i18n.authorDraftChoosePhoto}
        </button>
      </section>
    </div>
  );
};
