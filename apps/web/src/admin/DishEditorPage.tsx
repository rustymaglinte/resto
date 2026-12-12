import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import type { AdminDish, AdminMenuItem } from '@lutong-bahay/shared/api';
import { CATEGORY_IDS, type CategoryId } from '@lutong-bahay/shared/categories';
import { DISH_LIMITS as L, type DishCopy, type DishCopyByLang } from '@lutong-bahay/shared/menu/rules';
import { parsePeso, toPesoInput } from '@lutong-bahay/shared/money';
import { categories } from '../data/categories';
import { photoUrl } from '../data/dishes';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { Field, TextArea } from './Field';
import { useApi } from './useApi';
import styles from './admin.module.css';

/** The editor's form state: plain strings, converted to the API's shape on save. */
interface CopyForm {
  summary: string;
  story: string;
  ingredients: string;
  pairsWith: string;
  alt: string;
}
interface Form {
  name: string;
  category: CategoryId;
  price: string;
  showOnWebsite: boolean;
  signature: boolean;
  en: CopyForm;
  fil: CopyForm;
}

const EMPTY_COPY: CopyForm = { summary: '', story: '', ingredients: '', pairsWith: '', alt: '' };

/** Story paragraphs are separated by a blank line; ingredients are one per line. */
const toCopyForm = (c: Partial<DishCopy> | null | undefined): CopyForm => ({
  summary: c?.summary ?? '',
  story: (c?.story ?? []).join('\n\n'),
  ingredients: (c?.ingredients ?? []).join('\n'),
  pairsWith: c?.pairsWith ?? '',
  alt: c?.alt ?? '',
});
const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const lines = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const fromCopyForm = (f: CopyForm): DishCopy => ({
  summary: f.summary.trim(),
  story: paragraphs(f.story),
  ingredients: lines(f.ingredients),
  pairsWith: f.pairsWith.trim(),
  alt: f.alt.trim(),
});
/** Only the Filipino fields that were filled in; null if none (the site then shows English throughout). */
function filipino(f: CopyForm): Partial<DishCopy> | null {
  const c = fromCopyForm(f);
  const filled = Object.fromEntries(Object.entries(c).filter(([, v]) => (Array.isArray(v) ? v.length : v)));
  return Object.keys(filled).length ? filled : null;
}

function formFor(dish: AdminDish | null): Form {
  return {
    name: dish?.name ?? '',
    category: (dish?.category as CategoryId | undefined) ?? CATEGORY_IDS[0],
    price: dish ? toPesoInput(dish.priceCentavos) : '',
    showOnWebsite: dish?.showOnWebsite ?? true,
    signature: dish?.signature ?? false,
    en: dish?.copy ? toCopyForm(dish.copy.en) : EMPTY_COPY,
    fil: toCopyForm(dish?.copy?.fil),
  };
}

/** /admin/menu/new and /admin/menu/:id (owner only): add or edit a dish and its website text. */
export function DishEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const dishRes = useApi<{ dish: AdminDish }>(isNew ? null : `/admin/menu/${id}`);
  const listRes = useApi<{ items: AdminMenuItem[] }>('/admin/menu');
  usePageTitle(isNew ? 'Add dish' : 'Edit dish');

  if (!isNew && !dishRes.data) {
    return (
      <section>
        <Link to="/admin/menu" className={styles.back}>
          ← Menu
        </Link>
        {dishRes.error ? (
          <p className={styles.formError} role="alert">
            {dishRes.error.message}
          </p>
        ) : (
          <p>Loading…</p>
        )}
      </section>
    );
  }
  // Keyed by dish so the form starts fresh for each dish.
  return <Editor key={id ?? 'new'} dish={dishRes.data?.dish ?? null} others={listRes.data?.items ?? []} />;
}

function Editor({ dish, others }: { dish: AdminDish | null; others: AdminMenuItem[] }) {
  const navigate = useNavigate();
  const justCreated = (useLocation().state as { created?: boolean } | null)?.created ?? false;
  const [form, setForm] = useState<Form>(() => formFor(dish));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };
  const setCopy = (lang: 'en' | 'fil', key: keyof CopyForm, value: string) => {
    setForm((f) => ({ ...f, [lang]: { ...f[lang], [key]: value } }));
    setSaved(false);
  };

  // The dish whose signature this one would take over, to say so next to the checkbox.
  const currentSignature = others.find((o) => o.category === form.category && o.signature && o.id !== dish?.id);
  const photo = dish?.photo ? photoUrl(dish.photo) : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const priceCentavos = parsePeso(form.price);
    if (priceCentavos === null || priceCentavos < 1) {
      setErrors({ priceCentavos: 'Enter a price like 345 or 345.50.' });
      return;
    }
    const copy: DishCopyByLang = { en: fromCopyForm(form.en), fil: filipino(form.fil) };
    const body = { name: form.name.trim(), category: form.category, priceCentavos, showOnWebsite: form.showOnWebsite, signature: form.signature, copy };
    setBusy(true);
    setErrors({});
    try {
      if (dish) {
        await api(`/admin/menu/${dish.id}`, { method: 'PATCH', body });
        setSaved(true);
      } else {
        const res = await api<{ dish: AdminDish }>('/admin/menu', { method: 'POST', body });
        void navigate(`/admin/menu/${res.dish.id}`, { replace: true, state: { created: true } });
      }
    } catch (err) {
      const apiErr = err as ApiError;
      setErrors(Object.keys(apiErr.fields).length ? apiErr.fields : { form: apiErr.message });
    } finally {
      setBusy(false);
    }
  };

  const copyFields = (lang: 'en' | 'fil') => {
    const c = form[lang];
    const en = form.en;
    const optional = lang === 'fil';
    const err = (key: string) => errors[`copy.${lang}.${key}`];
    // Filipino boxes show the English text as a placeholder: what the site will show if left empty.
    const ph = (value: string) => (optional && value ? `If empty: ${value}` : undefined);
    return (
      <>
        <TextArea
          label="Summary (on the dish card)"
          value={c.summary}
          maxLength={L.summary}
          rows={3}
          placeholder={ph(en.summary)}
          error={err('summary')}
          hint={optional ? undefined : `About four lines. ${c.summary.length}/${L.summary}`}
          onChange={(e) => setCopy(lang, 'summary', e.target.value)}
        />
        <TextArea
          label={`More about the dish${optional ? '' : ' (optional)'}`}
          value={c.story}
          rows={4}
          placeholder={ph(en.story)}
          error={err('story') ?? errors[`copy.${lang}.story.0`]}
          hint={optional ? undefined : 'Shown in "More on this Dish". Separate paragraphs with a blank line.'}
          onChange={(e) => setCopy(lang, 'story', e.target.value)}
        />
        <div className={styles.editorGrid}>
          <TextArea
            label="Key ingredients"
            value={c.ingredients}
            rows={4}
            placeholder={ph(en.ingredients.replace(/\n/g, ', '))}
            error={err('ingredients')}
            hint={optional ? undefined : 'One per line.'}
            onChange={(e) => setCopy(lang, 'ingredients', e.target.value)}
          />
          <div className={styles.editor}>
            <Field
              label={`Best enjoyed with${optional ? '' : ' (optional)'}`}
              value={c.pairsWith}
              maxLength={L.pairsWith}
              placeholder={ph(en.pairsWith)}
              error={err('pairsWith')}
              onChange={(e) => setCopy(lang, 'pairsWith', e.target.value)}
            />
            <Field
              label="Photo description (optional)"
              value={c.alt}
              maxLength={L.alt}
              placeholder={ph(en.alt)}
              error={err('alt')}
              hint={optional ? undefined : 'Read aloud to blind visitors, e.g. "Bowl of sinigang with prawns and kangkong".'}
              onChange={(e) => setCopy(lang, 'alt', e.target.value)}
            />
          </div>
        </div>
      </>
    );
  };

  return (
    <section>
      <Link to="/admin/menu" className={styles.back}>
        ← Menu
      </Link>
      <h1 className={styles.title}>{dish ? `Edit ${dish.name}` : 'Add a dish'}</h1>
      {justCreated && dish && (
        <p className={styles.success} role="status">
          {dish.name} was added. It&apos;s in the POS now{dish.showOnWebsite ? ' and on the website within a minute' : ''}.
        </p>
      )}

      <form className={styles.editor} onSubmit={submit} noValidate>
        <div className={styles.card}>
          <h2>Dish</h2>
          <div className={styles.editorGrid}>
            <Field label="Name" value={form.name} maxLength={L.name} error={errors.name} onChange={(e) => set('name', e.target.value)} />
            <div className={styles.field}>
              <label htmlFor="dish-category">Category</label>
              <select id="dish-category" value={form.category} onChange={(e) => set('category', e.target.value as CategoryId)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.en}
                  </option>
                ))}
              </select>
            </div>
            <Field
              label="Price (₱)"
              inputMode="decimal"
              value={form.price}
              error={errors.priceCentavos}
              onChange={(e) => set('price', e.target.value)}
            />
          </div>
          <label className={styles.toggle}>
            <input type="checkbox" checked={form.showOnWebsite} onChange={(e) => set('showOnWebsite', e.target.checked)} />
            Show on the website <span className={styles.muted}>(off = POS only, e.g. add-ons)</span>
          </label>
          <label className={styles.toggle}>
            <input type="checkbox" checked={form.signature} onChange={(e) => set('signature', e.target.checked)} />
            Signature dish of its category, featured on the home page
            {form.signature && currentSignature && <span className={styles.muted}> (replaces {currentSignature.name})</span>}
          </label>
          <div>
            {photo ? (
              <img src={photo} alt="" className={styles.dishThumb} />
            ) : (
              <p className={styles.muted}>No photo yet: the website shows a “photo coming soon” card. Photo uploads are coming soon.</p>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <h2>Website text: English</h2>
          {copyFields('en')}
        </div>

        <div className={styles.card}>
          <h2>
            Website text: Filipino <span className={styles.muted}>(optional)</span>
          </h2>
          <p className={styles.muted}>Anything left empty shows the English text on the Filipino site.</p>
          {copyFields('fil')}
        </div>

        {errors.form && (
          <p className={styles.formError} role="alert">
            {errors.form}
          </p>
        )}
        {Object.keys(errors).length > 0 && !errors.form && (
          <p className={styles.formError} role="alert">
            Please check the highlighted fields.
          </p>
        )}
        <div className={styles.rowActions}>
          <button type="submit" className={styles.primary} disabled={busy}>
            {busy ? 'Saving…' : dish ? 'Save changes' : 'Add dish'}
          </button>
          <Link to="/admin/menu" className={styles.secondary}>
            Back to menu
          </Link>
          {saved && (
            <span className={styles.success} role="status">
              Saved. The website shows the change within a minute.
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
