import { IonAlert, IonContent, IonIcon, IonPage, useIonRouter } from '@ionic/react';
import {
  addCircle,
  basketOutline,
  checkmarkCircle,
  checkmarkDone,
  closeCircle,
  create,
  fishOutline,
  leafOutline,
  nutritionOutline,
  trash,
} from 'ionicons/icons';
import { FormEvent, useState } from 'react';
import { Header } from '../components/main';
import { APP_ROUTES } from '../shared/constants/routes';
import { useI18nLanguage } from '../shared/hooks/use-i18n-language';
import { useShoppingList } from '../shared/hooks/use-shopping-list';
import { i18n } from '../shared/i18n/i18n';
import s from './ShoppingList.module.scss';

const createItemId = () =>
  `manual-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

export const ShoppingList = () => {
  useI18nLanguage();
  const router = useIonRouter();
  const { items, updateItems, hasStorageError } = useShoppingList();
  const [newItem, setNewItem] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [formError, setFormError] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const hasChecked = items.some((item) => item.checked);

  const addItem = (event: FormEvent) => {
    event.preventDefault();
    const text = newItem.trim();
    if (!text) {
      setFormError(true);
      return;
    }

    if (
      updateItems((current) => [
        ...current,
        { id: createItemId(), text, checked: false },
      ])
    ) {
      setNewItem('');
      setFormError(false);
    }
  };

  const saveItem = (event: FormEvent) => {
    event.preventDefault();
    const text = editText.trim();
    if (!text) {
      setFormError(true);
      return;
    }

    if (
      updateItems((current) =>
        current.map((item) =>
          item.id === editingId ? { ...item, text } : item,
        ),
      )
    ) {
      setEditingId(null);
      setFormError(false);
    }
  };

  return (
    <IonPage data-route={APP_ROUTES.shoppingList}>
      <Header
        currentState="dish"
        title={i18n.menuShoppingList}
        onExit={() => router.push(APP_ROUTES.home, 'back', 'replace')}
      />
      <IonContent fullscreen scrollY>
        <main className={s.body}>
          <div className={s.decoration} aria-hidden="true">
            <IonIcon icon={nutritionOutline} />
            <IonIcon icon={leafOutline} />
            <IonIcon icon={fishOutline} />
          </div>
          <div className={s.heading}>
            <h1>{i18n.menuShoppingList}</h1>
            <p>{i18n.shoppingSubtitle}</p>
          </div>
          {hasStorageError && (
            <p role="alert" className={s.error}>
              {i18n.shoppingStorageError}
            </p>
          )}
          <form onSubmit={addItem} className={s.addForm}>
            <label htmlFor="shopping-new-item">{i18n.shoppingInputLabel}</label>
            <div className={s.inputRow}>
              <input
                id="shopping-new-item"
                value={newItem}
                maxLength={200}
                placeholder={i18n.shoppingInputPlaceholder}
                onChange={(event) => {
                  setNewItem(event.target.value);
                  setFormError(false);
                }}
              />
              <button type="submit" disabled={hasStorageError}>
                <IonIcon icon={addCircle} aria-hidden="true" />
                {i18n.shoppingAdd}
              </button>
            </div>
          </form>
          {formError && (
            <p role="alert" className={s.error}>
              {i18n.shoppingEmptyName}
            </p>
          )}
          {items.length === 0 && !hasStorageError ? (
            <div className={s.empty}>
              <span className={s.emptyIcon} aria-hidden="true">
                <IonIcon icon={basketOutline} />
              </span>
              <p>{i18n.shoppingListEmpty}</p>
            </div>
          ) : (
            <ul className={s.list}>
              {items.map((item) => (
                <li key={item.id} className={s.item}>
                  {editingId === item.id ? (
                    <form onSubmit={saveItem} className={s.editForm}>
                      <label htmlFor={`shopping-edit-${item.id}`}>
                        {i18n.shoppingEditLabel}
                      </label>
                      <input
                        id={`shopping-edit-${item.id}`}
                        value={editText}
                        maxLength={200}
                        onChange={(event) => {
                          setEditText(event.target.value);
                          setFormError(false);
                        }}
                      />
                      <div className={s.itemActions}>
                        <button type="submit" disabled={hasStorageError}>
                          <IonIcon icon={checkmarkCircle} aria-hidden="true" />
                          {i18n.shoppingSave}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(null);
                            setFormError(false);
                          }}
                        >
                          <IonIcon icon={closeCircle} aria-hidden="true" />
                          {i18n.shoppingCancel}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <label
                        className={`${s.itemLabel} ${item.checked ? s.checked : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          disabled={hasStorageError}
                          onChange={() =>
                            updateItems((current) =>
                              current.map((entry) =>
                                entry.id === item.id
                                  ? { ...entry, checked: !entry.checked }
                                  : entry,
                              ),
                            )
                          }
                        />
                        <span>{item.text}</span>
                      </label>
                      <div className={s.itemActions}>
                        <button
                          type="button"
                          aria-label={i18n.shoppingEditItem.replace(
                            '{item}',
                            item.text,
                          )}
                          onClick={() => {
                            setEditingId(item.id);
                            setEditText(item.text);
                            setFormError(false);
                          }}
                        >
                          <IonIcon icon={create} aria-hidden="true" />
                          {i18n.shoppingEdit}
                        </button>
                        <button
                          type="button"
                          disabled={hasStorageError}
                          aria-label={i18n.shoppingDeleteItem.replace(
                            '{item}',
                            item.text,
                          )}
                          onClick={() =>
                            updateItems((current) =>
                              current.filter((entry) => entry.id !== item.id),
                            )
                          }
                        >
                          <IonIcon icon={trash} aria-hidden="true" />
                          {i18n.shoppingDelete}
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className={s.bulkActions}>
            <button
              type="button"
              disabled={!hasChecked || hasStorageError}
              onClick={() =>
                updateItems((current) => current.filter((item) => !item.checked))
              }
            >
              <IonIcon icon={checkmarkDone} aria-hidden="true" />
              {i18n.removeChecked}
            </button>
            <button
              type="button"
              disabled={!items.length || hasStorageError}
              onClick={() => setShowClear(true)}
            >
              <IonIcon icon={trash} aria-hidden="true" />
              {i18n.clearShoppingList}
            </button>
          </div>
          <IonAlert
            isOpen={showClear}
            header={i18n.shoppingClearTitle}
            message={i18n.shoppingClearMessage}
            onDidDismiss={() => setShowClear(false)}
            buttons={[
              { text: i18n.shoppingCancel, role: 'cancel' },
              {
                text: i18n.clearShoppingList,
                role: 'destructive',
                handler: () => {
                  updateItems(() => []);
                },
              },
            ]}
          />
        </main>
      </IonContent>
    </IonPage>
  );
};
