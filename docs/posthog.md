# Portfolio traffic

Open the [portfolio dashboard](https://us.posthog.com/project/246583/dashboard/2495472) for page rankings, time, game progress and conversion. Use **Activity → Events** in the buft.io PostHog project to inspect individual events. In the SQL editor, run the queries below. They use the events table directly. There is no local analytics database or dashboard.

## Traffic over the last week

```sql
SELECT
    toDate(timestamp) AS day,
    properties.source AS source,
    count(DISTINCT distinct_id) AS visits,
    countIf(event = '$pageview') AS views,
    countIf(event = 'cv_opened') AS cv_opens,
    countIf(event = 'contact_clicked') AS contact_clicks
FROM events
WHERE properties.$host = 'buft.io'
  AND timestamp >= now() - INTERVAL 7 DAY
GROUP BY day, source
ORDER BY day DESC, visits DESC
```

## Which sources bring people into a second world?

Each row counts visits with a pageview in the last 30 days. Reopening the same world, retrying a game or clicking two links counts once in each relevant column. CV and contact clicks are independent, so someone can reach out directly from a project.

```sql
SELECT
    referral,
    count() AS visits,
    countIf(worlds >= 2) AS explored_two_or_more,
    countIf(plays > 0) AS started_game,
    countIf(cvs > 0) AS opened_cv,
    countIf(contacts > 0) AS clicked_contact
FROM (
    SELECT
        distinct_id,
        properties.source AS referral,
        uniqExactIf(properties.page, event = '$pageview' AND properties.$pathname LIKE '/p/%') AS worlds,
        countIf(event = 'game_started') AS plays,
        countIf(event = 'cv_opened') AS cvs,
        countIf(event = 'contact_clicked') AS contacts
    FROM events
    WHERE properties.$host = 'buft.io'
      AND timestamp >= now() - INTERVAL 30 DAY
    GROUP BY distinct_id, referral
    HAVING countIf(event = '$pageview') > 0
)
GROUP BY referral
ORDER BY visits DESC
```

When sharing a link, use a known tag such as `https://buft.io/p/epam2021?utm_source=threejs` or `https://buft.io/?utm_source=codrops`. A recognized tag takes priority over the first referrer, including when an app hides it. Other supported tags are `awwwards`, `fwa`, `recent`, `hn`, `reddit`, `x`, `linkedin` and `github`. Untagged links still work through the referring domain, including Google search.

The browser keeps the category for the visit. Unknown tags are ignored. Earlier visits grouped under Other or Direct cannot be split retroactively.

## Which projects get opened?

```sql
SELECT
    properties.project AS project,
    countIf(event = '$pageview') AS opens,
    countIf(event = 'contact_clicked') AS contact_clicks
FROM events
WHERE properties.$host = 'buft.io'
  AND properties.$pathname LIKE '/p/%'
  AND timestamp >= now() - INTERVAL 30 DAY
GROUP BY project
ORDER BY opens DESC
```

## Recent events

```sql
SELECT timestamp, event, properties.page AS page, properties.target AS target,
       properties.source AS source, properties.$device_type AS device
FROM events
WHERE properties.$host = 'buft.io'
ORDER BY timestamp DESC
LIMIT 100
```

## Interpretation

- Each tab gets a random visit ID in session storage. The next event after 30 minutes of inactivity starts a new visit. Refreshes and opening a project again count as new pageviews. The same visitor can have many visits.
- A project counts when its dialog opens, including direct links and switching projects. Scrolling past a lotus leaves the pageview count unchanged. Closing the dialog returns to the homepage.
- `cv_opened` tracks opening the CV. `contact_clicked` reports the email, LinkedIn or GitHub link clicked. An email click does not establish that a message was sent.
- `shrine_clicked` has target `stone` or `cv`. The cube and Water garden use the same `carving` page and report `game_started` on first play. Only the Water garden can send `shrine_revealed`. Older data also includes the retired 2D relief, which reported under `carving` too.
- Direct includes visits with no recognized tag and no referrer, including withheld referrers. The device category estimates screen size from the viewport width.
- The tracker skips Do Not Track and Global Privacy Control. The Worker rebuilds canonical paths and forwards a fixed set of fields. It omits raw referrers, URL parameters, visitor IP headers and cookies. Session replay, autocapture and person profiles are disabled. Blocked requests and missing JavaScript can undercount traffic.

## Time and game progress

`page_visible` records one visible interval in `visible_ms` on navigation, tab hiding or page exit. Resuming starts a fresh interval. Each interval is capped at 30 minutes, and CV time is separate from the lake. The dashboard sums intervals per page per visit before taking the median and mean. It only includes measured visits. Browser crashes can lose the final interval.

`game_started` records the first play action. `game_finished` has a `won` or `lost` target. Water garden uses `shrine_revealed` for a successful finish. A cube carving has no finish event, so the combined carving count cannot measure Water garden completion. The dashboard counts a visit once per game even after retries. Winning means a perfect Glite quiz or Yandex review, winning the Sperasoft match, saving the patient in Quantori, containing all tumors in EPAM, launching the Kontur rocket, completing all Lumiprobe challenges or finishing the Water garden. The MarketData harbor, AKTS workshop and stone cube are open-ended.

## Someone Always Blinks

The [Multiverse funnel](https://us.posthog.com/project/246583/insights/JfXlZqjE) counts visits to `/play/multiverse` over the last 30 days. It requires the five steps in order within one day, using the same per-tab visit ID as the rest of the portfolio. A player who reloads and continues later can finish without completing all five steps in that visit. Use the raw finish event for all endings.

| Event                          | When it fires                                                          | Target                     |
| ------------------------------ | ---------------------------------------------------------------------- | -------------------------- |
| `$pageview`                    | The game page mounts                                                   |                            |
| `multiverse_ready`             | The title first becomes playable                                       | `3d` or `map`              |
| `multiverse_launched`          | The player starts a new game or continues a save                       | `new` or `resume`          |
| `game_started`                 | First movement or inspection per launch                                |                            |
| `multiverse_chapter_entered`   | The chapter opens, including resuming a save                           | Chapter entered            |
| `multiverse_chapter_completed` | The player commits to a crossing                                       | Chapter left               |
| `game_finished`                | The player chooses an ending                                           | `watch`, `wall` or `turns` |
| `page_visible`                 | The visible interval ends, including time spent on the title and films |                            |

Filter on `page = multiverse` when using the shared events. Chapter targets follow the story in order — stone, cafe, pitch, customs, port, desk, ward, lens, dawnhold, mill, lake. The last chapter ends with a choice. Retrying, reloading or revisiting a chapter can produce more events in the same visit. The game never sends the contents of the save.

## Deployment

Only the production origin sends events. Set Worker bindings `POSTHOG_PROJECT_TOKEN` to the capture-only project token and `POSTHOG_REGION` to `us` or `eu`. Keep any personal query keys out of the website. For programmatic reads, use a separate local key limited to Query Read and this project with the [PostHog query API](https://posthog.com/docs/api/queries).

A successful POST to `/api/visit` returns 204 after checking the [Capture v1](https://posthog.com/docs/api/capture-v1) result. Missing configuration returns 503. An upstream failure or dropped event returns 502. To verify ingestion, visit the site and look for its pageview in PostHog.

View CV opens `/cv`. A visit to that page records a pageview, `cv_opened` and visible CV time, whether the visitor came from the lake or followed a direct link.
