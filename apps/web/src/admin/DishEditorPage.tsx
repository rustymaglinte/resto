import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useBeforeUnload, useBlocker, useLocation, useNavigate, useParams } from 'react-router';
import type { AdminDish, AdminMenuItem } from '@lutong-bahay/shared/api';
import { CATEGORY_IDS, type CategoryId } from '@lutong-bahay/shared/categories';
import { DISH_LIMITS as L, isFilled, type DishCopy, type DishCopyByLang } from '@lutong-bahay/shared/menu/rules';
import { parsePeso, toPesoInput } from '@lutong-bahay/shared/money';
import { categories } from '../data/categories';
import { api, type ApiError } from '../lib/api';
import { usePageTitle } from '../ui/usePageTitle';
import { DishPhotoField } from './DishPhotoField';
import { Field, TextArea } from './Field';
import { useApi } from './useApi';
import styles from './admin.module.css';

type Lang = 'en' | 'fil';
type CopyKey = keyof DishCopy;

/** The editor's form: plain strings, converted to the API's shape on save. */
type CopyForm = Record<CopyKey, string>;
interface Form {
  name: string;
  category: CategoryId;
  price: string;
  showOnWebsite: boolean;
  signature: boolean;
  en: CopyForm;
  fil: CopyForm;
}
/** Error messages by form field: 'name', 'price', 'en.summary', 'fil.story', … */
type Errors = Record<string, string>;

// ─── Form ⇄ API ────────────────────────────────────────────────────────────────────────────

/** Story paragraphs are separated by a blank line (single line breaks stay inside a paragraph); ingredients are one per line. */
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
/** Only the Filipino fields that are filled in; null if none (the site then shows English throughout). */
function filipino(f: CopyForm): Partial<DishCopy> | null {
  const filled = Object.fromEntries(Object.entries(fromCopyForm(f)).filter(([, v]) => isFilled(v)));
  return Object.keys(filled).length ? filled : null;
}

function formFor(dish: AdminDish | null): Form {
  return {
    name: dish?.name ?? '',
    category: (dish?.category as CategoryId | undefined) ?? CATEGORY_IDS[0],
    price: dish ? toPesoInput(dish.priceCentavos) : '',
    showOnWebsite: dish?.showOnWebsite ?? true,
    signature: dish?.signature ?? false,
    en: toCopyForm(dish?.copy?.en),
    fil: toCopyForm(dish?.copy?.fil),
  };
}

/** The same limits the server checks, so most mistakes are caught before saving. */
function validate(form: Form): Errors {
  const e: Errors = {};
  const name = form.name.trim();
  if (name.length < 2) e.name = 'Name must be at least 2 characters.';
  else if (name.length > L.name) e.name = `Keep the name under ${L.name} characters.`;
  const price = parsePeso(form.price);
  if (price === null || price < 1) e.price = 'Enter a price like 345 or 345.50.';
  for (const lang of ['en', 'fil'] as const) {
    const c = fromCopyForm(form[lang]);
    const required = lang === 'en';
    if (required && c.summary.length < L.summaryMin) e[`${lang}.summary`] = `Write at least ${L.summaryMin} characters.`;
    if (c.summary.length > L.summary) e[`${lang}.summary`] = `Keep this under ${L.summary} characters.`;
    if (c.story.length > L.storyParagraphs) e[`${lang}.story`] = `At most ${L.storyParagraphs} paragraphs.`;
    const longParagraph = c.story.findIndex((p) => p.length > L.paragraph);
    if (longParagraph >= 0) e[`${lang}.story`] = `Paragraph ${longParagraph + 1} is over ${L.paragraph} characters.`;
    if (required && c.ingredients.length === 0) e[`${lang}.ingredients`] = 'List at least one ingredient.';
    if (c.ingredients.length > L.ingredients) e[`${lang}.ingredients`] = `At most ${L.ingredients} ingredients.`;
    const longIngredient = c.ingredients.findIndex((i) => i.length > L.ingredient);
    if (longIngredient >= 0) {
      e[`${lang}.ingredients`] = `Ingredient ${longIngredient + 1} is over ${L.ingredient} characters. Put one ingredient per line.`;
    }
    if (c.pairsWith.length > L.pairsWith) e[`${lang}.pairsWith`] = `Keep this under ${L.pairsWith} characters.`;
    if (c.alt.length > L.alt) e[`${lang}.alt`] = `Keep this under ${L.alt} characters.`;
  }
  return e;
}

/** Server field paths ('copy.en.story.2', 'priceCentavos') → form fields, with "Paragraph 3:" style context. */
function fromServerErrors(fields: Record<string, string>): Errors {
  const e: Errors = {};
  for (const [path, message] of Object.entries(fields)) {
    const parts = path.split('.');
    if (parts[0] === 'copy' && (parts[1] === 'en' || parts[1] === 'fil') && parts[2]) {
      const key = `${parts[1]}.${parts[2]}`;
      const index = parts[3] !== undefined ? Number(parts[3]) + 1 : null;
      const prefix = index === null ? '' : parts[2] === 'story' ? `Paragraph ${index}: ` : parts[2] === 'ingredients' ? `Ingredient ${index}: ` : '';
      e[key] ??= prefix + message;
    } else {
      e[path === 'priceCentavos' ? 'price' : path] ??= message;
    }
  }
  return e;
}

// ─── Page ──────────────────────────────────────────────────────────────────────────────────

/** /admin/menu/new and /admin/menu/:id (owner only): add or edit a dish, its website text and photo. */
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
  const location = useLocation();
  const formRef = useRef<HTMLFormElement>(null);
  /** The dish as last saved on the server (saves and photo uploads update it). */
  const [current, setCurrent] = useState(dish);
  const [form, setForm] = useState<Form>(() => formFor(dish));
  /** The form as last saved, to tell whether there are unsaved changes. */
  const [baseline, setBaseline] = useState<Form>(form);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(() =>
    (location.state as { created?: boolean } | null)?.created && dish ? `${dish.name} was added. It's in the POS now.` : null,
  );

  // The "was added" note is for this visit only: drop it from history so a reload doesn't show it again.
  useEffect(() => {
    if (location.state) void navigate('.', { replace: true, state: null });
  }, [location.state, navigate]);

  // Unsaved changes: ask before leaving the editor (links, back button) or closing/reloading the tab.
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !busy && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (window.confirm('You have unsaved changes to this dish. Leave without saving?')) blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useBeforeUnload(
    useCallback(
      (e: BeforeUnloadEvent) => {
        if (dirty) e.preventDefault();
      },
      [dirty],
    ),
  );

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setCopy = (lang: Lang, key: CopyKey, value: string) => setForm((f) => ({ ...f, [lang]: { ...f[lang], [key]: value } }));

  /** Shows errors, then moves focus to the first one so it's in view (and read out) even on a phone. */
  const showErrors = (e: Errors, message: string | null) => {
    setErrors(e);
    setFormError(message);
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const problems = validate(form);
    if (Object.keys(problems).length) return showErrors(problems, null);

    const copy: DishCopyByLang = { en: fromCopyForm(form.en), fil: filipino(form.fil) };
    const body = {
      name: form.name.trim(),
      category: form.category,
      priceCentavos: parsePeso(form.price)!,
      showOnWebsite: form.showOnWebsite,
      signature: form.signature,
      copy,
    };
    setBusy(true);
    showErrors({}, null);
    try {
      if (current) {
        const res = await api<{ dish: AdminDish }>(`/admin/menu/${current.id}`, { method: 'PATCH', body });
        // Show what was saved (trimmed, split into paragraphs) as the new starting point.
        const saved = formFor(res.dish);
        setCurrent(res.dish);
        setForm(saved);
        setBaseline(saved);
        setNotice('Saved. Visitors see the change when their menu next refreshes (within a few minutes, or on reload).');
      } else {
        const res = await api<{ dish: AdminDish }>('/admin/menu', { method: 'POST', body });
        setBaseline(form); // not dirty any more, so leaving for the new dish's page isn't blocked
        void navigate(`/admin/menu/${res.dish.id}`, { replace: true, state: { created: true } });
      }
    } catch (err) {
      const apiErr = err as ApiError;
      const mapped = fromServerErrors(apiErr.fields);
      showErrors(mapped, Object.keys(mapped).length ? null : apiErr.message);
    } finally {
      setBusy(false);
    }
  };

  /** A photo upload is saved straight away; the server also clears the old photo description. */
  const onPhotoChange = (updated: AdminDish, uploaded: boolean) => {
    setCurrent(updated);
    if (!uploaded) return;
    const clearAlt = (f: Form): Form => ({ ...f, en: { ...f.en, alt: '' }, fil: { ...f.fil, alt: '' } });
    setForm(clearAlt);
    setBaseline(clearAlt);
    setNotice('Photo saved. Please describe the new photo under "Photo description" below, then save.');
  };

  const currentSignature = others.find((o) => o.category === form.category && o.signature && o.id !== current?.id);
  const errorCount = Object.keys(errors).length;

  return (
    <section>
      <Link to="/admin/menu" className={styles.back}>
        ← Menu
      </Link>
      <h1 className={styles.title}>{current ? `Edit ${current.name}` : 'Add a dish'}</h1>
      {notice && (
        <p className={styles.success} role="status">
          {notice}
        </p>
      )}

      <form ref={formRef} className={styles.editor} onSubmit={submit} noValidate>
        <div className={styles.card}>
          <h2>Dish</h2>
          <div className={styles.editorGrid}>
            <Field label="Name" value={form.name} maxLength={L.name} error={errors.name} announce={false} onChange={(e) => set('name', e.target.value)} />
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
              error={errors.price}
              announce={false}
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
        </div>

        <div className={styles.card}>
          <h2>Photo</h2>
          <DishPhotoField dish={current} onChange={onPhotoChange} />
        </div>

        <div className={styles.card}>
          <h2>Website text: English</h2>
          <CopyFields lang="en" value={form.en} english={form.en} errors={errors} onChange={(key, v) => setCopy('en', key, v)} />
        </div>

        <div className={styles.card}>
          <h2>
            Website text: Filipino <span className={styles.muted}>(optional)</span>
          </h2>
          <p className={styles.muted}>Anything left empty shows the English text on the Filipino site.</p>
          <CopyFields lang="fil" value={form.fil} english={form.en} errors={errors} onChange={(key, v) => setCopy('fil', key, v)} />
        </div>

        {(formError || errorCount > 0) && (
          <p className={styles.formError} role="alert">
            {formError ?? `Please fix ${errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`}.`}
          </p>
        )}
        <div className={styles.rowActions}>
          <button type="submit" className={styles.primary} disabled={busy}>
            {busy ? 'Saving…' : current ? 'Save changes' : 'Add dish'}
          </button>
          <Link to="/admin/menu" className={styles.secondary}>
            Back to menu
          </Link>
          {dirty && !busy && <span className={styles.muted}>Unsaved changes</span>}
        </div>
      </form>
    </section>
  );
}

/**
 * The text fields for one language. English is required; Filipino boxes show, as a placeholder,
 * the English text the site falls back to when they're left empty.
 */
function CopyFields({
  lang,
  value,
  english,
  errors,
  onChange,
}: {
  lang: Lang;
  value: CopyForm;
  english: CopyForm;
  errors: Errors;
  onChange: (key: CopyKey, value: string) => void;
}) {
  const isEnglish = lang === 'en';
  const fallback = (key: CopyKey) => (!isEnglish && english[key] ? `If empty: ${english[key].replace(/\n+/g, ' · ')}` : undefined);
  const common = (key: CopyKey) => ({
    value: value[key],
    error: errors[`${lang}.${key}`],
    placeholder: fallback(key),
    announce: false,
    onChange: (e: { target: { value: string } }) => onChange(key, e.target.value),
  });
  return (
    <>
      <TextArea
        label="Summary (on the dish card)"
        maxLength={L.summary}
        rows={3}
        hint={isEnglish ? `About four lines. ${value.summary.length}/${L.summary}` : undefined}
        {...common('summary')}
      />
      <TextArea
        label={isEnglish ? 'More about the dish (optional)' : 'More about the dish'}
        rows={4}
        hint={isEnglish ? 'Shown in "More on this Dish". Leave a blank line between paragraphs.' : undefined}
        {...common('story')}
      />
      <div className={styles.editorGrid}>
        <TextArea label="Key ingredients" rows={4} hint={isEnglish ? 'One per line.' : undefined} {...common('ingredients')} />
        <div className={styles.editor}>
          <Field label={isEnglish ? 'Best enjoyed with (optional)' : 'Best enjoyed with'} maxLength={L.pairsWith} {...common('pairsWith')} />
          <Field
            label="Photo description (optional)"
            maxLength={L.alt}
            hint={isEnglish ? 'Read aloud to blind visitors, e.g. "Bowl of sinigang with prawns and kangkong".' : undefined}
            {...common('alt')}
          />
        </div>
      </div>
    </>
  );
}
