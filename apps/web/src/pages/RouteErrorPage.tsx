import { isRouteErrorResponse, useRouteError } from 'react-router';
import buttonStyles from '../components/Button.module.css';
import menu from './Menu.module.css';

const RELOADED_KEY = 'lb-reloaded-for-update';

/**
 * A tab opened before a deploy still points at the old build's files, which no longer exist; the
 * next lazy-loaded page (e.g. /admin) then fails to load. Browsers word this differently.
 */
function isStaleBuild(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|Importing a module script failed|Failed to fetch dynamically|error loading dynamically/i.test(message);
}

/** Reloads once to pick up the new build; a second failure in the same minute shows the page instead (no reload loop). */
function reloadOnceForUpdate(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOADED_KEY) ?? 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/** Shown instead of a blank screen when a page fails to load or crashes. English, like the admin area. */
export function RouteErrorPage() {
  const error = useRouteError();
  const stale = isStaleBuild(error);
  if (stale && reloadOnceForUpdate()) return null;
  if (!stale) console.error(error);

  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main id="main" className={`container ${menu.page}`} lang="en">
      <meta name="robots" content="noindex" />
      <header className={menu.header}>
        <h1 className={`${menu.title} ${menu.scriptTitle}`}>
          {stale ? 'A new version is ready' : notFound ? 'Page not found' : 'Something went wrong'}
        </h1>
        <p>
          {stale
            ? 'The site was updated while this page was open. Reload to continue.'
            : 'Sorry, this page could not be shown. Reloading usually fixes it.'}
        </p>
      </header>
      <div className={menu.actions}>
        <button type="button" className={`${buttonStyles.button} ${buttonStyles.md} ${buttonStyles.solid}`} onClick={() => window.location.reload()}>
          Reload
        </button>
        <a href="/" className={`${buttonStyles.button} ${buttonStyles.md}`}>
          Back to home
        </a>
      </div>
    </main>
  );
}
