# prdeck

A browser dashboard for tracking GitHub pull requests across repositories and organizations.

![Open PRs across three fictional repositories, with new and updated PRs, review and CI status, and a watched PR](docs/screenshots/open-pull-requests.png)

## Get started

1. Open [prdeck on GitHub Pages](https://kuudori.github.io/prdeck/).
2. Under **Connect GitHub**, paste a personal access token and click **Connect**. Use the token links in the form if you need to create one. prdeck checks the token with GitHub before saving it.
3. Under **Choose what to track**, keep **PRs involving you** selected, choose repositories, or do both. Use **Find another repo** to search your account and known organizations, or enter `owner/name`. Select the repository from the results.
4. Click **Start tracking**.

### GitHub token and browser data

- Use a fine-grained token with read-only permissions and an expiry date. It can read public repositories and selected private repositories under one owner. [GitHub token permissions](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token)
- For private repositories across organizations, the setup form offers a classic token with `repo` and `read:org`. The `repo` scope can also grant write access. [GitHub classic token scopes](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)
- To rotate a token, open **Settings**, then click **Replace** under **GitHub token**.

prdeck runs in your browser and sends the token to the GitHub API. The production build uses a Content Security Policy that allows scripts by hash. It restricts script requests to the GitHub API and the page's own origin.

The browser stores the token and settings in local storage. It stores PRs and seen history in IndexedDB. GitHub Pages sites on the same hostname share an origin and can access the same local storage.

## Tracking

Click **Tracking** in the header to change which PRs prdeck fetches.

- **PRs involving you** uses GitHub's `involves:` search. It matches PRs you opened, commented on, were assigned to, or were mentioned in. [GitHub's `involves:` search](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests#search-by-a-user-thats-involved-in-an-issue-or-pull-request)
- **Repositories** tracks PRs in the selected repositories. Click **everyone** next to a repository to limit that repository to specific authors. Add a GitHub login, a team as `org/team`, or a team page URL.
- **Whole organizations** tracks PRs across an organization. If a search has more than 1,000 results, prdeck shows a banner. Narrow the scope to specific repositories.
- **How far back** limits open PRs by creation date. The choices are 30 days, 90 days (default), one year, and any time.

prdeck looks up team membership on each refresh. The token needs access to the team and its members. Teams can have up to 100 members. If a team lookup fails, prdeck stops the refresh and reports the error.

Changes to the tracking scope trigger a full sync.

![Tracking panel with three repositories and a team and author limit on willow-labs/signal](docs/screenshots/tracking.png)

## Open and merged PRs

**Open** shows tracked open PRs. **Merged** shows tracked PRs from the selected period. Choose 1, 3, 7 (default), 14, or 30 days on the **Merged** tab.

- **New** marks a PR that prdeck first finds after the initial sync.
- **Updated** marks an open PR whose latest commit or update time changed since you last marked it seen. A PR from the initial sync can also show **Updated** if its update time changes before you open it.
- **Seen** is the starting status for PRs in the initial sync. Opening a PR from the list or clicking **Mark seen** also sets that status.

New and updated PRs appear above seen PRs. Click **Mark new** to mark a seen PR as new again.

## Search

Search filters the current tab in your browser. Click **?** beside the search box to see examples. Use the arrow keys to choose an autocomplete suggestion, then press Enter or Tab to insert it. Escape closes open suggestions. With the suggestions closed, Escape clears the search.

```text
fix flaky repo:~api -author:bot -is:draft review:approved
```

PRs must match every term. Plain words match anywhere in the title. Put double quotes around a phrase to match it as a single term. Use `-` to exclude matches.

| Field | Values |
| --- | --- |
| `title:` | Text to find in the title |
| `author:` | A GitHub login, or `bot` for PRs opened by GitHub bot accounts |
| `repo:` | `owner/name` |
| `label:` | A label name |
| `status:` | `new`, `updated`, `seen` |
| `review:` | `approved`, `changes-requested`, `review-required`, `none` |
| `ci:` | `success`, `failure`, `pending`, `error`, `none`. Use with **CI checks** on. |
| `is:` | `draft`, `watched` |
| `created:`, `updated:`, `merged:` | A date such as `2026-10-01`. Prefix with `>`, `>=`, `<`, or `<=`. The default is `>=`. |

Author logins, repository names, and labels match the whole value. Add `~` for a substring match, as in `repo:~api`. Use `author:bot` to show only bot PRs or `-author:bot` to hide them.

Use **Sort** to change the order. Expand the count below the list to see PRs hidden by the current search.

## Watch a PR

Click the bell on a PR row to watch it. **Watching** in the header toggles the `is:watched` filter.

prdeck checks watched PRs every minute while the page is open, even when regular refresh is paused. The bell can notify you about new commits, reviews, and review status changes. It can also notify you when CI checks finish if **CI checks** is on. When a PR merges or closes, prdeck notifies you and turns off its bell.

The browser may ask for permission when you first turn on a bell. Use **Settings → Bell notifications** to allow notifications or send a test. The tab title counts events that occur while the tab is hidden, even without notification permission.

## Refresh and settings

The header shows when data last refreshed and whether prdeck is syncing, offline, paused, rate limited, or needs a new token. Click **Refresh** to check for changes. Use its menu to select **Full resync**.

- **Full sync** fetches tracked open PRs and recent merges. It runs on the first refresh and when the scope or date windows change. The next refresh also runs a full sync if the previous one was over an hour ago.
- **Incremental sync** fetches PRs updated since the previous sync, with a five-minute overlap. With **CI checks** on, it also checks open PRs whose checks were still running.

prdeck refreshes when the browser comes back online. It also refreshes on opening or returning to the tab if the last sync is over a minute old.

| Setting | Default | What it controls |
| --- | --- | --- |
| **Check for changes every** | 5 minutes | The regular refresh interval |
| **While the tab is in the background** | Stop after 2 hours away | When regular refresh pauses in a hidden tab. In the current build, **keep refreshing** also pauses after 2 hours. |
| **CI checks** | On | Check results on rows, the `ci:` filter, and follow-up requests for running checks |
| **Data in this browser → Clear** | | Removes cached PRs and seen history. The browser keeps the token, settings, and watched PRs. |

## Run locally

Use Node.js 24 to match the [GitHub Pages build](.github/workflows/pages.yml).

```sh
npm ci
npm run build
```

Open `dist/index.html` directly in your browser. Storage for local files varies by browser. [Browser storage behavior](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage#description)

For development, run `npm run dev` and open the URL printed by Vite.

Pushes to `main` trigger the [GitHub Pages workflow](.github/workflows/pages.yml). The hosted page checks for a newer build and shows **New version · reload** when one is available.

## Project layout

- [`src/App.svelte`](src/App.svelte) manages the page, refreshes, and watched PRs.
- [`src/components/`](src/components/) contains setup, tracking, settings, and the PR list.
- [`src/lib/github.js`](src/lib/github.js) fetches PRs and account data from GitHub.
- [`src/lib/query.js`](src/lib/query.js) matches search terms and supplies autocomplete values.
- [`src/lib/cache.js`](src/lib/cache.js) stores PRs, seen history, and sync metadata in IndexedDB.
