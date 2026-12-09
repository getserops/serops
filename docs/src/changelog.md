---
seo_title: "Changelog and release notes"
description: "Every SerOps release: new features, fixes, security notes and upgrade steps."
---
# Changelog

All notable changes to the SerOps project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
SerOps uses [Semantic Versioning](deployment/versioning.md) starting at
v1.0.0. Entries under **[Unreleased]** ship in the next tagged release.

---

## [Unreleased]

---

## [1.5.8] - 2026-12-09

Screen fixes from the review before the launch: the Getting Started wizard
follows the theme and fits a phone, the Overview's counts match the pages they
open, and a commit whose diff was never read says so. No database migration.

Set `SEROPS_VERSION=1.5.8` or `--version 1.5.8`. See the
[upgrade notes](deployment/upgrading.md#158-screen-fixes-before-the-launch).

### Changed

- **Demo data**: a demo project's services include every workload its
  Metrics page shows; it listed fewer before.

### Fixed

- **Getting Started wizard**: it follows the app's theme (in dark mode it was
  a white panel under near-white headings, its dialogs too). On a phone the
  step labels no longer run off the edge: the dots stand alone, with
  "Step 2 of 7: Observability" under them.
- **Overview counts**: "N total analyses" and "View all N analyses" are the
  count the Analyses page shows; the Overview counted only analyses with text.
- **Notifications**: "N unread" counts the entries the list shows; the
  escalation levels of one issue are one entry.
- **Empty Analyses page**: no longer reads "Showing 1-0 of 0", says how
  analyses arrive with a link to the sample incident, and "Analyze with AI"
  says why it is greyed.
- **Code changes**: the sample incident shows its commit, and a failed request
  says the changes could not be loaded instead of "no commits". A commit
  whose diff SerOps never read says "diff not read" instead of
  "0 files +0 −0"; the totals leave such commits out and say how many.
- **Phone width**: the demo's read-only note in Settings wraps instead of
  stopping mid-sentence, and a stacked table's card labels break between
  words only.

---

## [1.5.7] - 2026-12-08

Shorter analysis text with every time in its zone, times on screen that name
their zone, an AI Base URL that accepts a Docker service name, and a fresh
install that says what is not set up yet. No database migration.

Set `SEROPS_VERSION=1.5.7` or `--version 1.5.7`. See the
[upgrade notes](deployment/upgrading.md#157-shorter-analysis-text-ai-base-url).

### Changed

- **Analysis text**: each issue field has one job and a length. The root
  cause is short, the recommended action is numbered steps with one
  prevention step last, and a reasoning step is at most 25 words without
  repeating the root cause. Every time in the text names the zone the data
  gives ("00:24:45 UTC"). Analyses stored before keep their text.
- **Demo data**: every time in the demo moves with its analyses, including
  the dates inside the stored chat answers; the seeded issues are no longer
  escalated again after each reseed.

### Fixed

- **AI Base URL**: a Docker Compose service name such as
  `http://ollama:11434/v1` is accepted; before, only a host with a dot or an
  IP address was. Edit Config keeps the API Base URL it was given, and the
  screen shows why a URL is refused.
- **Fresh install**: the empty Log and Metric Providers tabs no longer say
  "Using system default"; an AI provider shows "Active" only once it is set
  up; with setup unfinished, the Overview says "Nothing is watched yet" and
  lists what is missing, in place of "All clear".
- **Times on screen show their zone**: the Metrics charts, the correlated
  timeline, the Overview's recent analyses, the chat and the top bar's clock
  name the zone, and metric points are read as UTC (they were read as local
  time, an hour off in Paris).
- **Metrics gauge**: "Average Usage" is now "Average of the line", with a note
  that the line is the busiest service at each moment. The figure is
  unchanged.
- **"Ask AI" in the read-only demo** is off, like the other writes; it posted
  a message nobody answered.
- **Kubernetes state**: a rollout whose image is the same, written once short
  and once in full (`python:3.12-slim` and
  `docker.io/library/python:3.12-slim`), is no longer read as an image change.
- **Traces docs**: [which project reads a span](integrations/traces.md), and
  that projects share no spans only when spans carry `project_name`.

---

## [1.5.6] - 2026-11-26

A new Overview that reads at a glance, an issue panel that puts the cause
and the steps first, and minimum severity on delivery channels and routing
rules that now filters. Helm installs build correct webhook and email links,
the sign-up page says when sign-up is closed, and the first-admin command asks
for the same password as the form. No database migration.

Set `SEROPS_VERSION=1.5.6` or `--version 1.5.6`. **Channels and rules with a
minimum severity will receive fewer notifications than before**: see the
[upgrade notes](deployment/upgrading.md#156-minimum-severity-filters-helm-links).

### Changed

- **Overview**: one status card with a sentence that says how many services
  have an open critical issue, and one square per service: open issue, affected by
  one, healthy. "Needs attention now" shows the three worst open issues: what
  is broken, why, the first step. **Services** lists every service by name in
  the three groups, in place of the 12-tile map. The week is two small panels,
  issues per day and the causes as one bar. A service name two projects share
  shows its project ("notifier · Fleet"). On a phone the lower panels show
  only their header, as in 1.5.5.
- **Issue panel**: the summary, then the root cause (first two sentences, with
  "Show more"), then the recommended action as numbered steps, all shown. "Why
  the AI thinks so" is folded, with the confidence on its title. On a resolved
  issue whose cause the team corrected, the confirmed cause and "What fixed
  it" come first. No text is removed; folded text stays in the page.
- **Service health API**: returns every service, up to 200 (before: the 12
  worst), with `project_name` and `affected_by` on each.
- **Demo data**: the demo organisation has one Slack delivery channel and one
  routing rule (Critical, production). The channel's webhook is a placeholder
  that is never sent to.

### Fixed

- **Minimum severity filters**: until 1.5.5 the "Min severity" of a delivery
  channel or a routing rule never blocked anything. It now applies: Info lets
  Info, Warning and Critical through, Warning lets Warning and Critical
  through, Critical only Critical; with a floor set, an analysis with no issue
  does not notify. The dropdowns offer Any, Info, Warning and Critical, in
  English and French; floors saved as Low, Medium or High show as Info,
  Warning and Critical and keep working without being re-saved.
- **Helm links**: the chart (0.2.8) sets `SERVER_URL` and `BASE_URL` from the
  public URL. Before, the GitLab webhook URL and the links in notification
  emails started with `None/` on Helm. A value under `backend.env` still wins.
- **Sign-up page**: once sign-up is closed, `/register` says so and links to
  sign in, with no form. Invitation links are not affected.
- **First admin**: `create_superadmin` asks for at least 10 characters with an
  upper-case letter, a lower-case letter and a number, as the sign-up form
  does.
- **Single sign-on**: the email domains hint names the right command,
  `manage.py sso_domains`.

---

## [1.5.5] - 2026-11-24

Fixes in the web app: scripts and stylesheets compressed behind a proxy, the
Overview's three key numbers, phones and tablets, and French. No backend
change and no database migration.

Set `SEROPS_VERSION=1.5.5` or `--version 1.5.5`. Upgrading from 1.5.4 needs
nothing else.

### Fixed

- **Compression behind a proxy**: the frontend container sent its scripts and
  stylesheets uncompressed whenever a proxy sat in front of it (2.57 MB
  instead of 0.80 MB on a first visit to an analysis page). They are now
  gzipped whatever sits in front. The quick-start and the local demo already
  compressed in their own Caddy; the gain is for a Helm install behind an
  ingress that does not compress, or any proxy of your own.
- **Overview**: Open critical, Open issues and System Health share one
  arrangement from 1280 px.
- **Phones and tablets**: an analysis or trace card opens on a tap anywhere on
  it; traces are compact cards on a phone; notification buttons are 44 px on
  touch screens; the chat fits a phone held sideways; the Analyses and log
  tables fit at 1280 px.
- **French**: the chat's greeting and errors, the AI's confidence everywhere
  it shows ("Élevée", "Moyenne", "Faible", "Inconnue"), and the page language
  for screen readers.

---

## [1.5.4] - 2026-11-24

Fixes in the web app: the System Health gauge, and the severity chips and
the confidence word in French. No backend change and no database migration.

Set `SEROPS_VERSION=1.5.4` or `--version 1.5.4`. Upgrading from 1.5.3 needs
nothing else.

### Fixed

- **Overview, System Health**: the gauge's half-circle fits inside its card;
  before, its ends were cut by the card's bottom edge. Its unfilled part is
  visible in both themes, and on a narrow card the status goes under the
  gauge instead of past the card's edge.
- **French**: the severity and log-level chips on the Overview, the analysis
  page and the batch timeline are in French ("CRITIQUE", "AVERTISSEMENT",
  "ERREUR") instead of the server's English value. The AI's confidence beside
  the root cause reads "Élevée", "Moyenne" or "Faible".

---

## [1.5.3] - 2026-11-23

The web app on a phone and a tablet, and the rest of the French interface.
On a computer with a full-width window nothing changes. No backend change
and no database migration.

Set `SEROPS_VERSION=1.5.3` or `--version 1.5.3`. Upgrading from 1.5.2 needs
nothing else.

### Added

- **Docs**: [Replay your last incident](getting-started/replay-past-incident.md),
  linked from the quick-start.

### Changed

- **Docs**: the open source promise, the roadmap and the license page say
  what has shipped and what the Terms say; the preamble of the contributor
  agreement (CLA.md) matches them.

### Fixed

- **Phones and tablets**: the page starts on the first screen (within 200 px
  instead of about 360 on a phone); the top bar stays in place up to 860 px;
  the Overview keeps "Needs attention now", the three key numbers and the
  recent analyses open and folds the other panels; each analysis is a
  two-line card; the Issues list picks its layout from the width it has, and
  its description is never 0 px wide; on touch devices controls are 44 px
  high and nothing is under 24 by 24 px; text fields are 16 px, so an iPhone
  no longer zooms in on focus; the chat box stays above the on-screen
  keyboard; no text under 12 px up to 1,024 px; the menu drawer keeps the
  focus and closes on Escape. A mouse keeps the compact sizes.
- **French**: about 890 sentences, labels and messages that stayed in
  English in the French interface are translated. The English text is
  unchanged. Product names, codes, filter syntax and text from the server
  stay as they are.

---

## [1.5.2] - 2026-11-22

A clearer web app: a shorter Overview, one colour rule, dates in your time
zone, keyboard access and a corrected French translation. No backend change
and no database migration.

Set `SEROPS_VERSION=1.5.2` or `--version 1.5.2`. Upgrading from 1.5.1 needs
nothing else.

### Added

- **ROADMAP.md and SUPPORT.md** in the repository: what is planned and where
  to ask for help.
- **README**: a picture of the Overview on the first screen.
- **Docs**: Enterprise Terms 1.2, data-processing terms 1.0, a security
  overview, a security pack and a security questionnaire (with a CSV).

### Changed

- **Overview**: six panels instead of eleven: Needs attention now, three
  key numbers, recent analyses and deployments, the 7-day trend with the
  root cause breakdown, service health. Sentinel figures, AI correlation
  insights and workloads by cluster moved to Settings > Sentinel, the
  Analyses list and Settings > Clusters, with the same data. The
  mean-time-to-resolve tile and the AI recommendations tile are gone.
- **Issue headlines**: an issue is shown by the first sentence of its
  description, cut at a word boundary when it is long, never inside a word
  or inside quoted error text. The full text is in the tooltip and in the
  issue drawer. Stored texts are unchanged.
- **Colours**: red means "needs action". A resolved or muted issue keeps
  its severity as a neutral outlined chip; "Open", "Acknowledged",
  "Resolved" and "Muted" have the same tone on every page; notices use one
  info tone.
- **Dates and time zones**: every date follows the time zone and the
  language chosen in the user menu; about 30 places ignored both. Detail
  views show the exact time with its zone, tables show relative time with
  the exact time in the tooltip, and the log table names its zone in the
  column heading.
- **Issues table**: the Component column fits a service name, the
  description shows a two-line headline, and the "Age" column is hidden by
  default (still available under Columns).
- **Analysis page**: when an analysis found exactly one issue, the card
  that repeated the page title and the suggested fix is gone.
- **One name per page**: the menu entry, the page heading and the browser
  tab say the same thing, in English and French.
- **Paid features**: the license key and the features it turns on are
  called "paid license" and "paid features" instead of "Enterprise license"
  and "SerOps Enterprise", because they start with the Business plan. Names
  only: no key, feature or behaviour changes. The docs describe the paid
  licenses as Business or Enterprise.
- **Keyboard and screen readers**: one `<main>` landmark on every signed-in
  page, "Skip to content" as the first Tab stop, accessible names on the
  chat box and 17 settings controls. The notifications panel is a named
  dialog that takes the focus and closes on Escape.
- **Notifications**: an escalation reads "Escalation level 2: Pod crash in
  Shopfront" instead of "ESCALATION (Level 2): POD_CRASH in Shopfront"; the
  levels of one issue show as one entry.
- **Public demo**: the controls that would write are switched off with the
  read-only sentence as their tooltip, instead of failing on click. A
  visitor can close the banner for the session. The demo landing page says
  what SerOps does and what the demo shows.
- **Helm chart 0.2.4**: description, keywords, home page, icon and Artifact
  Hub annotations. No template or value changes.
- **Docs**: key examples are an obvious placeholder.

### Fixed

- **French**: about 180 labels were in English title case and are in
  sentence case; eleven sentences said "incident" where the English says
  "issue" and say "problème". About 70 sentences of the Issues page stayed in
  English whatever the language; they are translated, and its filters and
  columns fit the French text.
- **Dark theme**: the timeline on the analysis page, the page buttons of
  Analyses and Issues, and the track of the gauges and of the span bars of a
  trace use the theme's colours (they were white or near-white).
- **Phone**: the counts of "Workloads by cluster" no longer run off the
  screen, and the scope filters of Issues no longer cut their French labels.
  The AI Providers table no longer breaks a provider's name one letter per
  line.
- **AI Chat on the public demo**: the conversation card no longer runs below
  the screen.

### Upgrade

- No migration, no new setting, no changed default. Set the version and
  restart. Going back to 1.5.1 is the same step with the old version.
- **If you built on the frontend**: `npm run lint` now fails on a new
  literal colour outside `src/styles/design.css`; `frontend/DESIGN.md` has
  the rules.

---

## [1.5.1] - 2026-11-22

Security fixes for sign-in, email addresses and outbound
requests, found by our own review of 1.5.0, and fixes in the web app.

Set `SEROPS_VERSION=1.5.1` or `--version 1.5.1`. One migration runs on its
own. It stops if two accounts have the same email address in different
case; see Upgrade before you start.

### Added

- **A local demo in one command**: `deploy/demo/demo.sh` starts SerOps with
  Docker Compose on `http://localhost:8080` and loads the data of the live
  demo. No AI key is needed and the demo is read-only. See the README.

### Changed

- **Docs**: diagrams are drawn with a copy of Mermaid served by the docs
  site itself (11.17.2, the version the theme loaded from unpkg.com), fetched
  only on pages that show a diagram. A reader's browser no longer contacts
  unpkg.com, and a self-hosted or offline copy of the docs shows its
  diagrams.
- **Overview**: less text on the first screen. "Needs attention now" shows
  the first sentence of the issue's description, three lines of the cause
  and the first three steps, each with "Show more". The rows below show one
  whole first sentence. The stored texts are unchanged.
- **Analysis page**: the page downloads an analysis once instead of twice.
- **Public demo**: a shorter banner, in English and French.

### Fixed

- **AI Chat**: two bold paragraphs in a row are no longer shown on one line.
- **Read-only demo**: a write the server refused is never shown as a
  success. Creating a project showed "Project created successfully!"
  although nothing was created. A refused write now shows the read-only
  notice, and only that.

### Security

- **Sign-in**: failed password attempts are counted. Ten failures in 15
  minutes for one account from one address stop that address for that
  account; 100 from all addresses stop password sign-in for the account,
  until the window ends. An unknown address takes as long to refuse as a
  wrong password, so timing does not reveal which accounts exist.
- **Email addresses** are one identity whatever their case: stored
  lowercase, looked up without regard to case, and unique. An address that
  another organisation's single sign-on claims can no longer be invited,
  provisioned by SCIM or registered elsewhere.
- **Outbound requests** to the URLs you configure resolve the host name
  once, check every address it resolves to, and connect to a checked
  address. This now covers SCM and CI providers, notification senders,
  webhooks, the Ollama probe and the SSO token exchange.
- **Masking**: more token formats are masked before text reaches the AI
  (among them Stripe, GitHub fine-grained tokens, Slack app tokens and
  webhooks, SendGrid, Twilio, npm, PyPI, Hugging Face, DigitalOcean, Google
  OAuth, Azure account keys and SAS signatures, credentials in URL query
  strings and cookies). Six patterns that took seconds on one very long
  line now run in linear time.
- **Demo sign-ins** last 8 hours and are not extended by use; expired
  sign-in tokens are deleted every hour.
- Removed the unused `POST /api/organisation/create/`.

### Upgrade

- Migration: `Users 0018`. It adds a unique rule on the lowercase email
  address and changes no row. If two accounts differ only in the case of
  their address, it stops before changing anything and lists them (masked,
  with their user ids). Merge, rename or delete the extra account, then
  start the upgrade again. See
  [Upgrade notes](deployment/upgrading.md#upgrade-notes) for a query that
  checks beforehand.
- A script that retries a wrong password in a loop is refused with 429
  after ten attempts. Settings: `SEROPS_LOGIN_MAX_FAILURES_PER_SOURCE`,
  `SEROPS_LOGIN_MAX_FAILURES_PER_ACCOUNT`,
  `SEROPS_LOGIN_FAILURE_WINDOW_SECONDS`.
- Helm chart 0.2.3: new value `django.outboundAllowPrivate` (default
  `true`, the behaviour until now). An install shared by several
  organisations must set it to `false`
  (`SEROPS_OUTBOUND_ALLOW_PRIVATE=false` on the quick-start).
- New optional settings: the three `SEROPS_LOGIN_*` above and
  `SEROPS_DEMO_TOKEN_HOURS`.

---

## [1.5.0] - 2026-11-21

Analysis accuracy and integration fixes, most of them found by installing
1.4.0 fresh on Kubernetes estates and by a review of the integrations. A
data source that fails is no longer read as a quiet window, an alert is
analysed from the moment it started, and the analysis reads more of what
explains an incident: data that stopped, job and change events, JVM
garbage collection, failed deploys. It also carries the fixes of a security
review of the API and of single sign-on (see Security).

Set `SEROPS_VERSION=1.5.0` or `--version 1.5.0`. Five migrations run on
their own and only add columns and tables. Two things to check after upgrading:
OpenSearch now verifies TLS by default, and an existing Bitbucket webhook
needs **Setup Webhook** run again. On Kubernetes, chart 0.2.2 changes where
`backend.env` applies and which image the workers run (see Upgrade).

### Added

- **Data that stopped**: a project whose log volume falls sharply against
  the window before, a service that logged steadily and went silent, or a
  service whose traces stopped, is reported instead of being read as a
  healthy window. If the analysis finds nothing else, it opens one WARNING
  and a healthy summary becomes degraded. See
  [Configure data collection](how-to/configure-data-collection.md).
- **Change and job events**: INFO lines that name an operation (reindex,
  migration, deploy, restart, failover and similar) reach the analysis, chat
  and post-mortem drafts as context, at most 20 lines per analysis. They
  never open an issue on their own. One extra log query, only for a window
  that is analysed.
- **JVM garbage collection**: on Prometheus, Mimir and VictoriaMetrics,
  the analysis reads the share of time the worst JVM of each service spent
  in garbage collection and its collections per minute, when the store has
  those metrics. See [Prometheus](integrations/prometheus.md).
- **One evolving incident stays one issue**: an open or muted issue on the
  same project, environment and component absorbs a finding of another
  type seen within `SEROPS_ISSUE_CONTINUITY_HOURS` (default `2`, `0` turns
  it off), instead of a new issue per step. The issue keeps the type each
  analysis saw. See [Tune deduplication](how-to/tune-deduplication.md).
- **Alerts**: an unmatched alert is listed under Alerts & routing →
  Delivery Channels with the labels tried. A repeat notification of an
  alert already analysed is linked to the first analysis and starts no new
  one. See [Alerts](integrations/alerts.md).
- **Analyses list**: a Trigger column (Scheduled, Alert received,
  Investigation) and a separate Sentinel column with Sentinel's decision
  and its reasons. The analysis page shows both the same way.
- **Failed deploys**: a rejected Flux apply and a failed Argo CD sync are
  recorded as failed deployments with the controller's message, and a
  commit whose pipeline failed is shown to the AI as not deployed. A failed
  CI/CD run's commits reach the analysis.
- **Unlabelled workloads**: on Kubernetes, the analysis names the three
  busiest pods among containers that carry no service label.
- **Azure Monitor**: `AppExceptions`, failed `AppRequests` and failed
  `AppDependencies` are read.
- **Bitbucket**: Bitbucket Pipelines runs are polled, like GitHub Actions
  and GitLab CI. Built from Atlassian's API documentation; not yet tested
  against a live Bitbucket workspace.
- **Traces**: spans sent over OTLP carry their environment and project, and
  an analysis reads the spans of its own environment and project plus those
  that name neither. See [Traces](integrations/traces.md).
- **Overview, Issues and Analyses**: the environment and cluster filters
  are kept in the address, so a filtered page can be shared.
- **AI usage**: post-mortem drafts are recorded with usage type
  `postmortem` and count towards the monthly budget.
- **Usage counting for a public demo instance**, off by default. SerOps
  ships no tracking. An operator who runs a public demo can set
  `SEROPS_USAGE_SCRIPT_PATH` and `SEROPS_USAGE_WEBSITE_ID` to count page
  views with a tool they host themselves: page names only, no record ids
  and no query strings. Unset, the web app loads nothing and sends nothing.
  See [Configuration](deployment/configuration.md).
- **Demo data**: the demo organisation (`seed_demo_org`) loads 14 analyses
  and their 10 issues from our benchmark runs on test environments, in
  place of hand-written examples. They are shown under a fictional
  organisation name, with role names in place of people, and with three
  conversations with the AI stored as they were asked. No AI spend is shown
  for them: it was not recorded. The read-only demo hides the buttons its
  server refuses and figures that come from our test schedule.

### Changed

- **A failed or partial data source is never read as healthy.** A log,
  metric or trace query that is refused or fails (connection error, 401 or
  403, 429, 5xx, timeout) used to count as "no errors". The analysis now
  records each source as ok, unavailable, partial or truncated, tells the
  AI so, and a run whose log store refused the query reads the same window
  again next time. See [Troubleshooting](troubleshooting.md).
- **Alert window**: an alert analysis looks from 20 minutes before the
  alert started to 2 minutes after SerOps received it, capped at two hours.
  It used to look 3 minutes either side of receipt.
- **Alert routing**: the project is found from the alert's labels
  (`service`, `service_name`, `app_kubernetes_io_name`, `app` and others),
  then a `namespace` that names a project, then the only project of a
  single-project organisation. An alert that matches nothing is no longer
  analysed against the organisation's first project.
- **Overview**: System Health, the Service Health Map and Top Failing
  Services use one formula based on open issues (Healthy from 85, Degraded
  from 60); every panel states its time window; MTTR shows its sample size
  and "Not enough data" for a small sample. See
  [How health is scored](user-guide/dashboard.md#how-health-is-scored).
- **Scheduled log window**: capped at `SEROPS_MAX_LOG_WINDOW_MINUTES`
  (default `360`); the analysis says when the cap applied.
- **Log sample**: every service with errors keeps a share of the lines
  sent to the AI, so one loud service no longer takes them all. The total
  is unchanged.
- **Exception lines**: a log line with an exception class and its message
  (`ValueError: ...`) counts as an error whatever its level field says.
- **Kubernetes metrics**: CPU is shown as "% of one core" and no longer
  judged against the 80 % threshold; memory that stays steady near its
  limit with no restart is context, not an anomaly or a warning.
- **Code-review notes**: a note on a healthy deploy is INFO and is not
  linked to the deployed commit.
- **Flux**: an event is a deploy only when the apply changed something;
  other events are answered 200 and ignored instead of 400.
- **Environment names**: `prod`, `prd` and `live` are production, `stage`,
  `stg` and `preprod` are staging, `dev` and `develop` are development; any
  other name (`qa`, `uat`, `preview`) is kept. Deploys, alerts and metric
  queries use the same names.
- **Default Claude model**: the default Claude model changed from
  `claude-sonnet-5` (1.4.0) to `claude-sonnet-5-5` (1.5.0); set the model in
  Settings → AI Providers to keep the earlier one. The seeded Claude provider
  is moved only when no organisation uses it.
- **Post-mortem drafts**: likely process factors the data does not show are
  written as questions to fill in, not as findings.
- The demo sign-in page says "example incidents".

### Fixed

- **Logs**: a scheduled run reads the log store its deployment is scoped
  to (environment, region or namespace), not the organisation's default. An
  analysis reads only its own environment's logs. The service is read from
  every field name a store uses (`service`, `service.name`, `app`,
  Kubernetes labels), and level and service under `lvl`, `loglevel`,
  `levelname` and `svc`.
- **Check my data** no longer reports good news while errors sit under a
  field it cannot read: it names the field. A scheduled run whose store has
  logs but none with the project's tag says so (`logs_not_tagged`).
- **Google Cloud**: JSON loggers' `level` (pino, zap, winston, structlog)
  is read when Cloud Logging rates the line INFO or DEFAULT. Cloud
  Monitoring in VM mode returns series, reads memory as used rather than
  available, and scales CPU to percent. GKE metrics follow the project's
  namespace rules.
- **Datadog**: log search follows the cursor instead of reading one page;
  429 and 5xx are retried; a gap in a metric series is no longer read as 0.
- **Azure Monitor**: the `Syslog` and `ContainerLog` tables are read with
  their own columns; a metric grain without a value is no longer read as 0.
- **AWS CloudWatch**: more than 50 log groups are all read; metric
  discovery no longer stops before the project's series.
- **Prometheus, Mimir, VictoriaMetrics**: container metrics are read at one
  cgroup level per service, so node-wide CPU no longer shows as
  "unlabelled containers" and pod-level series are not added twice. The
  health check works under a path prefix and says why it fails; in VM mode
  on a store with only container metrics it says to set Topology Mode to
  Kubernetes. Environment matchers accept every spelling.
- **OpenSearch**: the health check works for a read-only user and says why
  it fails.
- **Deploys and commits**: the analysis sees the deploys and commits of
  the project's own services and repositories, for every provider (GitHub,
  Argo CD and Flux deploys never matched before). Commits from an SCM
  webhook or a manual sync get their diffs. A polled deploy is stamped when
  its run finished, not when SerOps polled.
- **Argo CD and Flux**: a deploy gets the environment it deploys to, not
  the namespace of the Application or the Flux object; multi-source Argo CD
  Applications record their deploys; a HelmRelease takes its Git commit
  from `metadata.originRevision`. See [GitOps](integrations/gitops.md).
- **Kubernetes rollouts**: a rollback that creates no new pod reads as the
  image change it is.
- **GitHub Actions and GitLab CI**: the Sync button of a CI/CD binding no
  longer answers 500. A sync that gets 404, 401 or 403 says so, and the
  binding form asks for `owner/repo` or `group/project or project ID`.
- **Jenkins and Bitbucket**: the username saved in Settings → Integrations
  is kept, so a secured Jenkins authenticates. A successful build that
  recorded no deploy answers with a warning that says why.
- **Bitbucket webhooks**: every delivery was refused. SerOps now sets the
  secret on the webhook it creates and verifies `X-Hub-Signature`.
- **Integrations API**: an observability integration created without
  capabilities gets its provider's; a credentials object without a token is
  refused instead of saved without one.
- **Chat**: log lines name their service (Elasticsearch, Datadog and most
  other stores showed `[unknown]`), code changes come from the analysis'
  own commits for every provider, and every turn keeps the log excerpt.
  Tables, headings and lists in an answer are shown as tables, headings
  and lists.
- **AI usage**: Claude cache tokens are counted, and usage is priced by the
  model that answered, so spend and the monthly budget no longer read low.
  A provider spending limit is reported as `SPEND_LIMIT` with the date
  access returns.
- **Investigations**: the trace count is right when logs or metrics are
  present or the spans come from Tempo; with no span and no latency metric
  the result says latency was not observable.
- **Overview and Issues**: every panel follows the environment and cluster
  filters (MTTR, the Service Health Map and Recent Deployments did not);
  the Issues tiles follow the scope filters; the environment picker offers
  "development", which matches the data.
- **Analysis pages**: an unknown id shows "Analysis not found"; the header
  says Resolved or Muted when the issues are; an analysis that found
  nothing says so; the Actions column stays inside the Analyses table.
- **Settings**: an integration card shows the instance's own address and
  when it was added; AI providers are described by the API they speak.
- **Demo and sample incident**: the reasoning steps cite only what an
  analysis reads; demo organisations are left out of scheduled runs.

### Security

- API error responses no longer carry the text of an unexpected exception,
  which could hold a host, a connection string or a token. The backend log
  has the details.
- Organisation, project, environment and service names are escaped in
  every query SerOps builds (PromQL, LogQL, Datadog, Tempo, Google Cloud).
  On a shared Prometheus, a crafted project name could read another
  organisation's series.
- A signed webhook (GitHub, Jenkins, Bitbucket, Azure DevOps, SCM) is
  accepted only for the repository, job or pipeline of its binding; events
  for anything else are acknowledged and ignored.
- Elasticsearch and OpenSearch requests are checked against the outbound
  policy before every request, not only when the integration is first
  used.
- OpenSearch verifies the TLS certificate by default (`verify_certs`), with
  a **Verify TLS certificate** checkbox in the Elasticsearch and OpenSearch
  forms.
- Whole IBANs are masked before logs reach the AI; the country, check
  digits and last digits used to pass.
- The Flux webhook parses the revision in linear time on any input.
- **Single sign-on**: the hand-off that ends a single sign-on checks the
  whole sign-in token, its expiry and that the account is active, as every
  API request does, and is rate-limited. It used to compare only a part of
  the token.
- **OpenID Connect**: with an identity provider trusted to omit
  `email_verified` (Microsoft Entra ID by default), the multi-tenant
  discovery addresses are refused, and the issuer and expiry of the ID
  token are checked.
- **Outbound requests**: every address that is not publicly routable is
  refused, including one carried inside an IPv6 form of an IPv4 address.
- **Integration health checks**: checking all integrations at once is a
  `POST` that needs the right to use integrations; it was a `GET` open to
  any reader. The read-only demo account no longer makes the server call
  a provider through any `GET`.
- **Cache**: Redis over TLS (`rediss://`) or a socket (`unix://`) is used
  as the shared cache. Before, only `redis://` was, so sign-in throttles
  were kept per process on those installs.
- **Logs**: the AI's answers and the analysis prompt, which holds log
  lines, are no longer written to the backend log.
- **API reference**: the interactive reference (`/api/docs/`) is off
  unless `SEROPS_API_DOCS=true` is set.
- **Audit log export**: cells that a spreadsheet would read as a formula
  are neutralised.
- **Repository**: an unused log-shipper configuration file that held a
  login was removed, and a scan for literal passwords now runs before each
  commit and in CI.

### Documentation

- [Prometheus](integrations/prometheus.md): a Grafana Alloy example for
  container metrics, `service_name` from the workload, labelling metrics
  pushed over OTLP, and the names the JVM figure needs on VictoriaMetrics.
- [Loki](integrations/loki.md): Promtail Helm-chart values and a Grafana
  Alloy example. [OpenSearch](integrations/opensearch.md): an OpenTelemetry
  Collector recipe. [Elasticsearch](integrations/elasticsearch.md): where
  the environment comes from in the Kubernetes recipe.
- [GitOps](integrations/gitops.md): one notification per binding, what
  counts as a deploy, a failed deploy or an ignored event.
  [Jenkins](integrations/jenkins.md): the step needs the HTTP Request
  plugin and sends the commit.
- [Observability overview](integrations/observability-overview.md): an
  analysis reads one log store. [Traces](integrations/traces.md): how
  pulled traces are matched to an analysis.
- [OpenSearch](integrations/opensearch.md): the permissions the SerOps
  user needs on its own CI/CD index. [Prometheus](integrations/prometheus.md):
  restart the collector for the OTLP labels to apply.
- [Install on GKE](deployment/gke.md): commands for 1.4.0, with the data
  services on your own cluster. The integration pages give a
  `kubectl exec` form of `check_ingest` next to the `docker compose` one.
- [Data Protection](security/data-protection.md#what-serops-stores): a new
  section, What SerOps stores: what each analysis keeps, the limits and the
  retention defaults. [Metrics](user-guide/metrics.md): what SerOps reads
  from each metric store, and what it does not.
- [Quick start](getting-started/quick-start-self-hosted.md): four values
  to set, `SEROPS_ENCRYPTION_KEY` among them, and the steps as a fresh
  install shows them. [Bitbucket](integrations/bitbucket.md): sign-in is by
  access token.
- Enterprise Terms section 3.4 and the vendor facts page are updated; see
  [Enterprise Terms](legal/enterprise-terms.md) and
  [Vendor facts](legal/vendor-facts.md).

### Dependencies

- Backend: Django 5.2.19, celery and kombu 5.7, redis-py 8.1, gunicorn
  27.0.1, protobuf 7, openai 3.50, opensearch-py 3.2, elasticsearch 8.19.3,
  anthropic 2.8 or later, python-json-logger 4.2.
- Frontend: the image is built on Node 26; Vite 8, Vitest 4, framer-motion
  14, react-icons 5.7, bootstrap 5.3.9; `@iconify/react` removed (unused).

### Known limits

- **The component of an issue can differ between identical runs.** The
  analysis prompt defines an issue's component in two ways: the service
  that logged the errors, or the service where the cause lives. When the
  faulty service logs no errors itself, two runs on the same data can name
  either one; the cause they describe is the same. Both definitions were
  already in 1.4.0. The [benchmark page](https://serops.ai/benchmark) says
  how this can move its held-out score. A fix is planned for a later
  release.
- **Logs that stop part-way through a window are read as healthy.** The
  stopped-data check compares whole windows and stands down when the window
  already holds 300 records, so logs that stop for part of a window (4 of 7
  minutes in our tests) are not reported.
- **One noisy service can crowd out the others.** The log query keeps the
  newest 5,000 records of a window; when one service's error flood fills
  them, the errors of the other services do not reach the analysis.
- **Failures visible only in INFO lines or in request metrics are not seen.**
  SerOps reads WARN and ERROR lines and infrastructure metrics; a failure
  that shows only in INFO lines, or only in request rates or latency
  metrics, is missed.

These three are listed on the [benchmark page](https://serops.ai/benchmark)
with the incidents they cost; none has a fix yet.

### Upgrade

- Migrations: `Data 0062`–`0063`, `ai_model 0004`, `org_settings 0022`,
  `traces 0004`.
- OpenSearch: `verify_certs` defaults to `true` (it was `false`). Set it to
  `false` only for a self-signed certificate you trust.
- Bitbucket: run **Setup Webhook** again on an existing CI/CD binding; the
  webhook created by 1.4.0 and earlier has no secret.
- Alerts: check Alerts & routing → Delivery Channels for alerts that match
  no service; they are no longer analysed.
- Helm chart 0.2.2: `backend.env` and `backend.envFrom` now reach the
  Celery workers, Celery beat and the migration job as well as the API
  pods. Before, a variable set there was missing from the workers, which
  run the analyses, the integration calls and the notifications. Check that
  nothing you set there was meant for the API pods only. The Celery worker
  and beat images now follow `backend.image` unless `celeryWorker.image` or
  `celeryBeat.image` is set; before, pinning `backend.image.tag` (a patch
  release, a registry mirror) left the workers on the chart's default
  version.
- New optional settings: `SEROPS_ISSUE_CONTINUITY_HOURS`,
  `SEROPS_MAX_LOG_WINDOW_MINUTES`, `SEROPS_USAGE_SCRIPT_PATH`,
  `SEROPS_USAGE_WEBSITE_ID`, `SEROPS_API_DOCS`.
- `health-check-all` is now `POST /api/providers/integrations/health-check-all/`
  and needs `integration.use` (it was a GET open to any reader). A script
  that called it with GET gets 405. The token owner's email in a health
  check's `details` is returned only with `integration.manage`.
- The interactive API reference (`/api/docs/`) is off unless `DEBUG` or
  `SEROPS_API_DOCS=true` is set.
- The cache is checked at start-up: `REDIS_URL` (or `CELERY_BROKER_URL` when
  it is unset) may be `redis://`, `rediss://` or `unix://`; any other scheme
  stops the backend with a clear error. With neither set, it starts with a
  warning that throttles and SAML request tracking are kept per process.
  The quick-start, the Helm chart and Redis over TLS (`rediss://`) need no
  change.

---

## [1.4.0] - 2026-11-15

The Enterprise features compliance teams ask for by name: SAML 2.0 single
sign-on, SCIM 2.0 provisioning and audit streaming to a SIEM. Each needs an
Enterprise license that lists it; without one it is inert and everything
else works as before. OpenID Connect sign-in with group rules, teams, the
audit log and its export stay in Community
([open source promise](open-source-promise.md)).

Set `SEROPS_VERSION=1.4.0` or `--version 1.4.0`. Six migrations run on
their own and are reversible. Upgrading from 1.2.x: read the 1.3.0 notes
first.

### Enterprise

- [SAML 2.0 single sign-on](enterprise/saml.md): a service provider per
  organisation, sign-in started from SerOps or from the identity provider,
  signed assertions required, encrypted assertions supported, each
  assertion accepted once. Groups map to roles and teams with the same rules
  as OpenID Connect. Walkthroughs for Microsoft Entra ID, Okta and Keycloak.
  Single logout is not supported.
- [SCIM 2.0 provisioning](enterprise/scim.md): Microsoft Entra ID and Okta
  create accounts, keep roles and teams in line with groups, and deactivate
  people the moment they leave; their sessions and API tokens stop at once.
- [Audit streaming to a SIEM](enterprise/audit-streaming.md): every audit
  event, within seconds, to syslog (RFC 5424 over TLS, TCP or UDP) or HTTPS
  (JSON, NDJSON or Splunk HEC, with an authorization header and an optional
  signature). At least once and in order, retried until accepted.

### Added

- [Require single sign-on](security/authentication.md#require-single-sign-on)
  for OIDC and SAML: members can no longer sign in with a password; the
  organisation's admins keep theirs as a way back in.

### Security

- Removing someone from every mapped identity-provider group now ends the
  sessions they already hold the next time the identity provider refuses
  them (CV-01); with SCIM, at once.
- A successful SSO sign-in (OIDC or SAML) is now in the audit log as
  `LOGIN` with `source: sso` or `saml`, like a password sign-in, and so
  reaches audit streaming. Before, only refused sign-ins, account creations
  and role or team changes were recorded.
- The backend refuses to start when an Enterprise feature's code cannot
  load, instead of answering 404 on its endpoints; a startup warning flags
  an `API_URL` that does not end in `/api`.

### Upgrade

- Migrations: `Users 0017`, `ee 0002`–`0004`, `Data 0060`–`0061`.
- New dependency in the backend image: `python3-saml` 1.16 (with `xmlsec`
  and `lxml`). `rotate_secrets` also covers the SAML keys and audit-stream
  secrets.

---

## [1.3.1] - 2026-11-13

Fixes found by installing 1.3.0 on AKS, GKE and EKS, and dependency updates.
No migrations and nothing to change: set `SEROPS_VERSION=1.3.1` or
`--version 1.3.1`.

### Fixed

- **Google Cloud Logging**: plain-text `ERROR` lines on stdout reach Check
  my data and investigations. GKE rates every plain-text stdout line INFO,
  and 1.3.0 left them out: an investigation on GKE collected 1 log out of
  1,000 errors and missed the cause.
- **AWS CloudWatch, Kubernetes mode**: metrics are read from the right
  cluster when the account and region list several with the same namespace
  and Service names. CloudWatch keeps listing a deleted cluster's series for
  two weeks; 1.3.0 could read those and give an investigation no metrics.

### Documentation

- [Install on AKS](deployment/aks.md), [GKE](deployment/gke.md) and
  [EKS](deployment/eks.md): the exact commands we ran, least-privilege
  roles for Azure Monitor, Google Cloud and CloudWatch, and a teardown
  script per cloud in `deploy/cloud/`. Azure Monitor, Google Cloud and
  CloudWatch are live-tested on managed Kubernetes in the
  [compatibility](integrations/compatibility.md) table.
- Helm: the chart verify command accepts a chart re-published from `main`,
  as 1.3.0 was.

### Dependencies

- Backend: minor and patch updates (boto3, Google Cloud client libraries,
  grpcio, protobuf, pydantic, numpy, celery 5.5.3).
- Frontend: minor and patch updates (React 19.3, React Router 7.18.5,
  TanStack Query 5.107, axios 1.21).

---

## [1.3.0] - 2026-11-11

Users, roles and teams, the Enterprise edition, and a security release.
Read [Upgrading → 1.3.0](deployment/upgrading.md#130-users-roles-and-teams)
first: `SEROPS_ENCRYPTION_KEY` is now required (then run `rotate_secrets`
once), and the Helm chart refuses an ingress without TLS. Set
`SEROPS_VERSION=1.3.0` or `--version 1.3.0`.

Teams and SSO group mapping are in Community; custom roles and per-project
access are Enterprise, published in the same repository under the
[SerOps Enterprise License](license.md). A new install can open a sample
incident before connecting anything.

### Security

- Stored credentials have their own key, `SEROPS_ENCRYPTION_KEY`, instead of a hash of `DJANGO_SECRET_KEY`, so a leaked signing key no longer opens them. The key can be changed with `rotate_secrets`, and a value that cannot be decrypted is reported rather than read as empty. **Required on upgrade:** see [Upgrading](deployment/upgrading.md).
- Erasing an account now removes the email from the audit log, where it stayed in `details`, and application logs in the account code name users by ID. The sole admin of an organisation is refused (409), as documented: it used to delete the organisation and every other member with it.
- HSTS was never sent behind a proxy (the Helm ingress, Caddy), though 1.2.14 said so: the proxy talks plain HTTP to the backend, which saw every request as insecure. With `SEROPS_HTTPS` the backend now trusts the proxy's `X-Forwarded-Proto`. The same cause made **Setup webhook** register an `http://` URL with GitHub and GitLab on an HTTPS install, and `SECURE_SSL_REDIRECT=True` behind a load balancer, which the docs advised, redirected forever; the docs now say to keep `SEROPS_HTTPS` and let the load balancer redirect.
- Changing your email needs your password and a link sent to the new address; every session then ends and the old address is told. A stolen session could move the account to another address for good, or squat an address another organisation's SSO claims. SSO accounts keep their identity provider's email.
- OpenID Connect: each sign-in is bound to the browser that started it, and uses a nonce and PKCE. Before, someone could get a victim to load their callback URL and sign the victim in to their own account. A provider must now say the email is verified: providers that leave `email_verified` out are refused unless their host is in `SSO_TRUST_MISSING_EMAIL_VERIFIED` (default `login.microsoftonline.com`).
- The session timeout in Settings → Security is now enforced, including the 8-hour default: nothing read it before. Set it to Never to keep the previous behaviour.
- Failed logins are in the audit log: JSON clients, so every normal login, were never recorded.
- New passwords are validated when changed from the profile and when set from an invitation, as they already were on registration and reset.
- The backend refuses to start outside DEBUG with `replace-me` or a similar placeholder as a secret, or with a `DJANGO_SECRET_KEY` under 32 characters.
- After an SSO sign-in the app now has the user's permissions straight
  away, and the user payload of login, profile and SSO has one shape (the
  organisation's name, plus `organisation_id`).
- **Settings → Team is now Settings → Users**, next to Roles and Teams, as
  in Grafana. Project buttons follow what you may do on each project.
- The "Setup is N% done" reminder covered the Save button of dialogs; it
  now stays behind them.
- `GET /api/services/all/` answered with a server error whenever services
  existed.

### Added

- A sample incident, offered from the setup wizard and from the empty analyses card: the real incident page on made-up data, labelled as such, so a new install shows what SerOps produces before anything is connected. It stores nothing in the organisation and calls no AI provider
- **[Open source promise](open-source-promise.md)**: every feature in SerOps
  Community stays in Community, under AGPL-3.0, forever, with no limits on
  users, projects, services or data. The page lists what Community includes
  as of 1.2.4 and the rule for anything new: governance features for large
  organisations go to Enterprise; security, reliability and the analysis
  stay in Community.
- **Enterprise edition.** The `ee/` directories hold Enterprise code under
  the SerOps Enterprise License; SerOps is complete without them,
  and CI runs every test with them deleted. **Settings → Enterprise license** installs
  an offline license key (Ed25519, no license server, no network call, no
  telemetry); without one, nothing changes. New platform permission
  `license.manage`; `GET /api/organisation/edition/` tells the app which
  Enterprise features are licensed.
- **Roles from your identity provider's groups.** In Settings → Security →
  Single Sign-On, map groups to roles (`platform-admins → Admin`,
  `sre → User`); the first matching rule wins. Choose the role of people
  in no mapped group, or refuse their sign-in, and whether roles are
  updated at every sign-in so your identity provider decides. The last
  admin is never demoted. People of listed email domains get an account
  at their first SSO sign-in without an invitation (on installs with
  several organisations the operator sets domains with
  `manage.py sso_domains`). Account creations, refusals and role
  changes are audited. Migrations `Users 0014`, `Data 0057`.
- **Custom roles (Enterprise).** Settings → Roles builds roles from individual
  permissions (*On-call*, *Auditor*…) next to Viewer, User and Admin.
  Assign them in Users or from an identity-provider group; editing a role
  applies to its members at once. Nobody can hand out, or edit a role
  with, more permissions than they hold, nor change a member who holds
  more; a role in use can't be deleted. Without a license, existing custom
  roles keep working and can be removed, not created, edited or handed out.
  Migrations `Users 0015`, `Data 0058`.
- **Teams, and per-project access (Enterprise).** Group members in
  Settings → Teams (Community, also from SSO groups) and, with Enterprise,
  keep a project to the teams given access (project → Access), each with
  a Viewer, User or Admin role on that project. Members outside see
  nothing of it: services, analyses, issues, investigations, dashboards,
  notifications or AI Chat context. Team roles add to organisation roles
  (a Viewer can be User on one project). SSO groups can fill teams. A
  test walks every API route as a member outside a restricted project.
  Migrations `Organisations 0014`, `Projects 0017`, `Users 0016`,
  `Data 0059`.

### Changed

- Our website said "every feature, no lite tier". That was too absolute to
  stay true once paid features exist, so it now says what we commit to: the
  full product in Community, no lite tier, no limits, and nothing ever moved
  out of it. We clarified it before any paid feature was built.
- The Contributor License Agreement covers the Enterprise edition; pull
  requests are checked by a signing bot.

### Removed

- `password_policy` from `GET` and `PUT /api/data/settings/security/`, and the redaction settings the docs described: no code applied them. Password rules are fixed, see [Settings](admin/settings.md).

### Helm

- **`ingress.tls` is required** when the ingress is enabled. A copy-paste
  install used to serve the login form and API tokens over plain HTTP, with
  no Secure cookies or HSTS. `ingress.allowInsecure=true` is the explicit
  opt-out, for TLS terminated in front of the ingress controller; plain
  requests redirect to HTTPS.
- **NetworkPolicies** are on: only the ingress controller reaches the
  frontend and the backend, nothing reaches the worker, beat or migration
  job, and only the release's own pods reach the dev Postgres and Redis.
  Egress stays open by default (`networkPolicy.egress` narrows it).
- **PodDisruptionBudgets** keep one backend, frontend and worker pod through
  a node drain, for components with more than one replica.
- Every pod runs as the release's own **ServiceAccount**, still with no token
  mounted.
- The dev services' passwords are generated at install and kept across
  upgrades, the bundled Redis requires one, and images are pinned to a patch
  version. `existingSecret` is the documented production path.
- Quick-start: images pinned, `no-new-privileges` everywhere, all
  capabilities dropped on the backend and frontend containers, the Redis
  password out of the process arguments, no slow-statement log (it wrote
  query parameters to the Postgres log), empty required values in
  `.env.example` so compose refuses to start on a placeholder, HSTS with
  `includeSubDomains`, backups written owner-only.

### CI and supply chain

- Every GitHub Action is pinned to a commit SHA; Dependabot opens the bumps
  weekly.
- Images are scanned before they are pushed and the build fails on a fixable
  critical or high finding. They are published with an SBOM and SLSA
  provenance, signed with cosign (keyless) and attested by GitHub; the chart
  is signed the same way. [SECURITY.md](https://github.com/getserops/serops/blob/main/SECURITY.md)
  explains how to verify them.
- `latest` now moves only with release tags; `main` publishes `edge`.
- The frontend build fails on a high or critical advisory in production
  dependencies.
- CLA signatures are kept in a separate repository, so mirroring the code
  never touches them.

### Upgrade notes

New migrations `Users 0014`–`0016`, `Data 0057`–`0059`, `Organisations 0014`
and `Projects 0017`, plus `ee.0001_initial` (the license key table) when the
`ee/` directories are present, applied by `migrate` as usual. Images built
without the `ee/` directories have no Enterprise code and no such table.
`SEROPS_ENCRYPTION_KEY` is required, the chart needs `ingress.tls` or
`ingress.allowInsecure`, and `latest` images follow releases only. See
[Upgrading](deployment/upgrading.md#130-users-roles-and-teams).

---

## [1.2.14] - 2026-11-07

Security and Kubernetes release. Migrations run on their own: Data 0056,
integrations 0011, org_settings 0021. Set `SEROPS_VERSION=1.2.14` or
`--version 1.2.14`. Read [Upgrading → 1.2.14](deployment/upgrading.md) first:
SSO, alert webhooks on shared installs and activation links change.

SerOps now installs on and reads GKE (logs, metrics, health check), and the
analysis sees what was done to the services: Kubernetes rollouts, CPU
throttling, per-service trace timings and traffic.

### Security

- Outbound requests: the CI/CD sync and embeddings go through the outbound URL policy and no longer follow redirects; errors no longer name internal addresses.
- Google Cloud keys accept only Google's token endpoint.
- Changing an integration's host asks for its credentials again.
- SSO creates accounts only for listed email domains; on several organisations only the operator sets them.
- Alert webhooks: the global secrets work only on a single-organisation install.
- Activation links are purpose-signed, expire after 7 days and cannot reactivate an account.
- Redaction catches secrets in escaped JSON, `key => value` and URL-encoded values.
- Kubernetes state is read only from the project's namespaces; PromQL values are escaped.
- Removed the unused `GET /api/data/logs`.
- Content-Security-Policy (scripts only from SerOps); fonts ship with the app (no Google Fonts); nginx hides its version.
- Behind HTTPS: Secure cookies and HSTS. Helm: no pod mounts a service-account token.
- Demo read-only guard and batch deletion scoped to the caller's organisation (external review).
- `pyasn1` 0.6.5.

### Added

- Kubernetes changes in the analysis: rollouts (image, memory and CPU limit changes), scale changes, containers that cannot start, Deployments short of replicas, CPU throttling.
- Per-service trace timings (p50/p95, errors, self time) and traffic, against the window before.
- Sentinel triggers `kubernetes_failure`, `trace_latency_spike`, `trace_error_spike`.

### Changed

- Sentinel active mode is the default: quiet windows skip the AI call. Organisations that never saved **Settings → Sentinel** move to active mode on upgrade; a mode an admin saved is kept. See [Sentinel](how-to/sentinel.md).
- Helm: replicas spread one per node; scheduling settings apply to every component.

### Fixed

- GKE: the chart installs; Google keys can be saved; logs get service, host and namespace; stderr levels; metrics work; health check says why it failed; onboarding asks for the project ID.
- AI providers: `OUT_OF_CREDIT` errors, quota errors say when they reset; Chat names the provider's problem.
- A traffic surge is no longer blamed on code.
- Commits are timed by deployment, not commit time.
- Severity per analysis; stuck and single-replica rollouts are WARNING; rollbacks read correctly; recurring issues take the newest text.
- Similar past incidents work without `OPENAI_API_KEY` (organisation's provider, else lexical).
- Restarts and OOMKills found when the namespace differs from the environment.
- Duplicate service names refused; Loki Check my data; Chat with keyless local models; organisation delete with large telemetry.

---

## [1.2.13] - 2026-11-01

Integrations release, no migration. Set `SEROPS_VERSION=1.2.13` or
`--version 1.2.13`.

Azure Monitor, Datadog APM and Grafana alerts now run end to end against real
services: Azure on AKS (one and two nodes) with Container Insights and
Application Insights, Datadog APM through the Datadog Agent, Grafana 11.3
alerting. See [Compatibility](integrations/compatibility.md).

### Fixed

- **Azure Monitor**: AKS logs never reached SerOps (the query used columns
  Container Insights does not have, and the failure read as "no logs"); the
  scheduler found no log table; AKS metrics had the wrong units. Logs and
  per-service CPU and memory now come from Container Insights, Application
  Insights logs from an OpenTelemetry collector are read with their level,
  and refused queries say what to fix.
- **Datadog APM**: no trace was ever pulled (every span search was refused).
  **Test connection** now checks trace sources (Datadog APM, Jaeger, Zipkin,
  Tempo), and for Datadog names the missing `apm_read` scope.
- **Alerts**: a resolved alert no longer starts a second analysis; a
  resolution arriving within 5 minutes of its alert is no longer dropped as a
  duplicate; Datadog's default monitor payload and its **Recovered**
  notifications are read correctly.
- **Organisations**: "Delete organisation" and "Delete my account" no longer
  fail while the organisation's apps are still sending traces.

---

## [1.2.12] - 2026-10-31

Cloud integrations release, no migration. Set `SEROPS_VERSION=1.2.12` or
`--version 1.2.12`.

Datadog and AWS CloudWatch now run end to end against real accounts: logs,
Check my data, metrics and an investigation, on VMs and on Kubernetes (the
Datadog Agent Helm chart, CloudWatch Container Insights). Both are marked
Live-tested in [Compatibility](integrations/compatibility.md).

### Changed

- A project with a single environment also reads logs that carry no
  environment (Lambda and ECS logs often name only the project).
- A project rule whose value names an environment
  (`kubernetes.namespace_name = production`) also puts its logs in that
  environment, on every log store. Container Insights logs carry no
  environment field.

### Fixed

- **Datadog**: logs with a time range were refused; the Datadog site from the
  form (EU, US3, US5) was ignored; metrics failed for organisation names with a
  space and were averaged over every host; Kubernetes mode returned no metric.
  Test connection also checks the application key. The Kubernetes setup in
  the docs installs, collects logs and tags by namespace.
- **AWS CloudWatch**: logs are found by log group name (`/ecs/shop-payments`),
  Lambda and ECS give the service; metrics work (they never did), on VMs and
  with Container Insights; an analysis no longer crashes on Logs Insights
  timestamps; CI/CD events are read where they are written. The Container
  Insights command in the docs works.
- Check my data reports a refused query as refused, not as "no logs".
- Metrics page: the CPU caption sits under the CPU chart. The onboarding box
  no longer covers dialogs.

---

## [1.2.11] - 2026-10-31

Small fix release, no migration. Set `SEROPS_VERSION=1.2.11` or
`--version 1.2.11`.

### Fixed

- Errors that come with both a code and a sentence showed the code: the
  read-only demo displayed `demo_read_only` instead of its message, and
  investigation limits their code. The sentence is shown.
- The tables of **Check my data** line up with their section's text.

The UI quality gate now checks the project Data tab on every CI run.

---

## [1.2.10] - 2026-10-31

Data collection release. Two migrations (Data 0055, Projects 0016) run on
their own. Set `SEROPS_VERSION=1.2.10` or `--version 1.2.10`.

**After upgrading,** SerOps finds logs it used to miss. Expect more analyses
and issues for a few batches, until Sentinel's baseline catches up.

### Logs as your shippers write them

Many standard setups silently got no data. Now:

- Elasticsearch and OpenSearch also search `logs-*`, `filebeat-*` and
  `logstash-*`, and a new **Index pattern** setting names your own indices.
  CloudWatch finds log groups named after the project, and a **Log groups**
  setting names them explicitly.
- Every level spelling is read: `WARN`, lowercase, Pino and Bunyan numeric
  levels, OpenTelemetry severity numbers, and lines with no level field.
- Elastic Common Schema (Filebeat, Elastic Agent), OpenTelemetry (including
  the Collector's Elasticsearch exporter), Fluent Bit, Pino and plain-text
  logs parse correctly. Datadog tags are matched as well as attributes.
- Environment spellings match: logs tagged `prod` belong to `production`.
- On Kubernetes, a log's host is the node, not the log shipper.

### Check my data

**Projects → [project] → Data** shows what the last scheduled run of each
environment did and, when it made no analysis, why. **Check my data** runs
the scheduled query against your log store one filter at a time and stops at
the first step that leaves nothing, with what to change. It lists the
project, environment and service values your logs carry (never log
messages) and fixes common cases in one click: list a service seen in your
errors, or accept an environment value your logs use (`live` for
Production). The onboarding wizard links to it when the first analysis has
not arrived.

### Project log rules

A project's logs no longer need a `project_name` field. Map the project onto
how your services are already grouped (`service.namespace`, a Kubernetes
namespace, an `app.kubernetes.io/part-of` or `team` label). Logs carrying the
project name or matching a rule belong to the project, in every log store.
Check my data lists how untagged logs are grouped and sets a rule in one
click. See [Projects tagged another way](how-to/configure-data-collection.md#projects-tagged-another-way).

### Analysis

- Warnings reach the AI (they were dropped from every prompt).
- An issue links only the commits the analysis says caused it, never a
  commit it named to rule out.
- During an incident, findings from reviewing the code are shown apart as
  code review notes: no notification, no commit blamed.
- Log lines in the prompt carry their host, so "fails on one node only" is
  visible; errors that differ only by a duration are grouped.

### Other fixes

- Log files rotate (`SEROPS_LOG_FILE_MAX_MB`, default 50).
- Redaction no longer blanks ordinary error text after words like `token`.
- The analysis log table shows the service of logs without `service_name`.
- The first batch of a project queries its own time window.

---

## [1.2.9] - 2026-10-27

Security and integrations release. One migration (Data 0054, runs on its
own). Set `SEROPS_VERSION=1.2.9` or `--version 1.2.9`.

**Upgrading with Docker Compose:** the containers now run as non-root
users. A logs volume created by an earlier release belongs to root, so the
backend logs to standard output until you give it the volume once; see
[Upgrading](deployment/upgrading.md#129-containers-run-as-non-root).

### Security

- **Containers run as non-root**: the backend as uid 10001, unable to
  change its own code; the frontend's nginx as uid 101. The Helm chart
  runs every pod under the Kubernetes *restricted* Pod Security Standard
  (no privilege escalation, capabilities dropped, seccomp, read-only root
  filesystem). See [Helm → Security context](deployment/helm.md#security-context).
- The legacy GitLab project registration had the same flaw as the project
  check fixed in 1.2.8, and on installs with several organisations could
  send another organisation's webhook secret to the caller's server. Fixed;
  a project registered by another organisation is now refused.
- Integration URLs refuse cloud-metadata addresses (private addresses still
  work for self-hosted backends). GitLab pipeline logs no longer echo
  GitLab's raw errors. Slack and Teams deliveries no longer follow
  redirects.

### Added

- **Sentry alerts**: a Sentry internal integration can start an analysis,
  verified by its signature. See [Real-time Alerts → Sentry](integrations/alerts.md#sentry).
- The alert that triggered an analysis, from any source, is now part of
  the evidence: for Sentry that includes the exception, release and stack
  frames. An alert alone is enough for an analysis.

### Fixed

- An organisation with no log integration (only traces, metrics or alerts)
  got no batch: batch creation crashed.
- Helm: alert secrets set in values (`alertSecrets.*`) never reached the
  backend; only `existingSecret` worked.

## [1.2.8] - 2026-10-26

Security release. No migrations: set `SEROPS_VERSION=1.2.8` or
`--version 1.2.8`. Upgrade if members you don't fully trust can create
services, or if your images are scanned.

### Security

- The GitLab project check used when adding a service could be pointed at
  any address by a member allowed to edit projects, and returned what it
  fetched. It now refuses cloud-metadata addresses, stays on GitLab's
  project API, doesn't follow redirects and returns only known fields.
  Self-hosted GitLab on a private network still works.
- Dependencies with published vulnerabilities updated: Django REST
  Framework 3.18.3, Pillow 13.0.0, certifi 2026.10.23. The images now
  apply operating-system security updates when they are built, and the
  backend image no longer contains pip.

### Fixed

- A request that failed once and then succeeded on retry could be reported
  as a warning, because the success line never reached the AI. Recovery
  lines are now part of the analysis.

### Added

- [RCA benchmark](development/rca-benchmark.md): incidents with a known
  root cause, run through the real analysis with your own AI key and scored
  by fixed rules, with failures reported.

## [1.2.7] - 2026-10-25

Security fix. No migrations: set `SEROPS_VERSION=1.2.7` or
`--version 1.2.7`.

### Security

- On installs with several organisations, cached dashboard panels (analysis
  feed, MTTR, root causes, service health, correlations) could show one
  organisation's figures to another for up to 5 minutes. Each user now has
  their own cached copy. Single-organisation installs were not exposed.

## [1.2.6] - 2026-10-25

Fixes from the end-to-end journey suite (Helm install to root-cause
analysis, every integration that runs locally), plus Argo CD / Flux
integrations and SSO sign-in domains.

**Upgrade:** migrations run automatically (`providers` 0015-0017, `Users`
0013). Pending invitation links stop working: they had no expiry. Re-send
them. The Celery worker now has a liveness probe
(`celeryWorker.livenessProbe.enabled`).

### Security

- Invitation links expire after 7 days (`INVITATION_TTL_DAYS`) and work
  once.
- CI/CD builds are kept per organisation: two organisations with the same
  Jenkins job name and build number no longer share a record.

### Added

- **Argo CD and Flux integrations** (no credentials). Bind a service to
  one and SerOps shows the webhook URL and secret to configure.
- **SSO sign-in domains**: people at your email domains can sign in with
  SSO before they are invited (Viewer role).
- Settings → Integrations: a **Trace Providers** tab (Jaeger, Zipkin,
  Tempo, Datadog APM); Splunk, Google Cloud and Azure Monitor as log
  providers; **Topology mode** in the provider form.
- An application service can be added without a repository.
- Recent Deployments and "Since the last deploy" include Argo CD, Flux and
  Jenkins deploys of services without a source-control binding.

### Changed

- One **primary** provider per capability and scope. Make the second one a
  fallback.
- The `critical_issue` notification fires when an issue becomes critical
  (new, escalated, or back after an hour), not on every analysis of an
  ongoing incident.

### Fixed

- A fresh Helm install could leave the Celery worker idle without error
  (liveness probe).
- Ollama: the Base URL is saved from the wizard and Settings, with no key.
- Sign-up says when the activation email could not be sent, and points to
  the inbox when it was.
- Saving a provider's Edit dialog no longer clears its environment and
  cluster.
- Argo CD deploys are recorded when the app already reads OutOfSync right
  after the sync.
- Analyses get traces for services that never start a trace, and for the
  investigation's own time window.
- Alertmanager alerts labelled `service_name` keep their service; trace
  IDs are no longer redacted as phone numbers.
- The Traces service filter lists and matches every service in a trace.
- Docs: Argo CD notification template (`oncePer`, body) and the Jenkinsfile
  environment.

---

## [1.2.5] - 2026-10-21

Personal notifications work again. No migrations: set
`SEROPS_VERSION=1.2.5` or `--version 1.2.5`.

### Fixed

- Personal notifications for subscribed projects (email, in-app and
  digests) were not being sent since the September 2026 notifications
  rework. They work again, now also respect your own severity choices, and
  daily or weekly digests arrive at 09:00 in your time zone. Deactivated
  users and users who left the organisation no longer receive them. The
  notifications guide now describes the real behaviour (opt-in
  subscriptions; quiet hours suppress rather than postpone).

### Changed

- The frontend `.env.example` recommends the relative `VITE_BASE_URL=/api`
  in production when the app and the API share a host (no CORS setup, one
  build for any domain).

---

## [1.2.4] - 2026-10-21

Integrations screens: dark mode, keyboard access and consistency. No
migrations, frontend only: set `SEROPS_VERSION=1.2.4` or `--version 1.2.4`.

### Fixed

- Log and metric provider rows, badges, health status and the provider
  dialogs ignored dark mode (white rows with light text).
- Provider pickers were not reachable by keyboard; they are now radio
  cards.
- Source Control showed **Add integration** twice and offered Jenkins, a
  CI/CD-only provider.
- Every Integrations tab has the same header, with the add action in the
  same place; tabs are in the URL (`?tab=cicd|logs|metrics`).
- Integration, provider and cluster dialogs: every field is linked to its
  label, for screen readers. All 69 provider screens pass an automated
  accessibility check in light, dark and phone layouts.
- A few panels (postmortem preview, metric tooltips, error panel, project
  environments) no longer force light colours.

---

## [1.2.3] - 2026-10-20

Fixes a 1.2.2 regression. No migrations: set `SEROPS_VERSION=1.2.3` or
`--version 1.2.3`.

### Fixed

- After saving their profile, a user's browser stored the organisation as
  a number, and the new organisation badge in 1.2.2 then broke the
  sidebar on every page until site data was cleared. Login, profile and
  demo sign-in now all return the organisation's name (plus
  `organisation_id`), and the sidebar ignores anything else.
- Demo sign-in returns the user's permissions, so the demo shows the right
  controls straight away.

---

## [1.2.2] - 2026-10-20

A security release from an internal review and penetration test of
roles, permissions and multi-tenancy, plus confirming an issue's root
cause when resolving it, one issue per shared cause, and logos and photos
stored in the database. Read the [upgrade notes](deployment/upgrading.md#122-security-release):
re-run **Setup Webhook** on each repository binding. Migrations Data
0051–0053, Projects 0015, Organisations 0013, Users 0012.

### Added

- Resolving an issue from its panel asks you to confirm or correct the
  root cause and the fix (prefilled with the AI's). Later analyses use the
  team's version first and see what the AI had said when it was
  corrected; similar-incident search uses it too. The panel shows who
  confirmed it. Migration `Data 0052`.
- Evidence on the analysis page links to where it lives: a commit to the
  batch's code changes (highlighted), a metric anomaly to its metrics, a
  pipeline to the timeline, and the failing trace to the trace.
- The organisation logo is shown next to the organisation name in the
  sidebar. Settings → General and Profile have **Remove logo** and
  **Remove photo**.

### Security

- Dependencies with known vulnerabilities upgraded: Django 5.1 → **5.2
  LTS** (5.2.17; 5.1 is past end of support), Django REST framework
  3.17.2, PyJWT 2.15, Pillow 12.3 (uploaded logos and photos go through
  it), requests 2.33, urllib3 2.8, and others. React Router 7.18 in the
  frontend. Two unused packages removed (`djangorestframework-simplejwt`,
  `react-stepper-horizontal`, which pulled in React 15). `pip-audit` and
  `npm audit` report no known vulnerabilities.
- The Django admin (`/api/admin/`) is off by default (set
  `DJANGO_ADMIN_ENABLED=True` to use it). It had no limit on failed
  logins, while every install has a superuser from the quick start. When
  enabled, its login now allows 10 failures per 10 minutes per client.
  Login rate limits also stop trusting client-written `X-Forwarded-For`
  entries (`TRUSTED_PROXY_COUNT`, default `1`).
- The app's pages were served without security headers (an nginx
  inheritance pitfall dropped them), so on Helm installs another site
  could embed SerOps in a frame (clickjacking). Every response now
  carries `X-Frame-Options: DENY`, `frame-ancestors 'none'`,
  `nosniff`, a Referrer-Policy and a Permissions-Policy. Docker Compose
  installs were covered by Caddy.
- An admin could change another member's email (then reset their
  password and sign in as them). The team API no longer changes emails;
  members change their own in their profile. The last admin of an
  organisation can no longer be demoted or removed, and an invalid role
  returns an error instead of a server error.
- A user of one organisation could create or delete webhooks on another
  organisation's GitLab project, using that organisation's stored token.
  Webhook actions now only act on the caller's own projects.
- Only admins add, edit, delete or test SCM/CI integrations (they hold
  credentials), as already for log/metric sources; only admins delete
  projects and services; viewers no longer read the security and SSO
  settings. The Integrations and Projects pages hide those controls
  from users who can't use them.
- Viewers are read-only again everywhere: they could trigger AI analyses
  and post-mortem drafts, change legacy GitLab projects, run provider
  checks, acknowledge issues and change the setup flow.
- The AI provider list is shared by every organisation; on installs with
  several organisations, only platform staff can change it now (an
  organisation admin could change or delete a provider for everyone).
- The SCM webhook receiver (`/api/webhooks/scm/<id>/`) accepted any
  payload when a binding had no secret, so a guessed binding id let an
  unauthenticated caller inject code-change data into a project. Every
  SCM binding now gets a secret on creation and the receiver rejects a
  binding without one. Existing bindings are backfilled (migration
  `Projects 0015`); re-point the provider-side webhook via **Setup
  Webhook** to send the new secret.
- The legacy GitLab project list (`GET /api/providers/`) returned the
  stored access token (encrypted, but still) to any member of the org,
  including viewers. The token is write-only now and never returned.
- Permissions are checked one way everywhere, modelled on Airflow and
  Grafana: a catalogue of named permissions (`project.write`,
  `integration.manage`, …) granted to the three roles, plus two platform
  permissions no organisation role holds. Every API endpoint declares the
  permission each method needs, and anything undeclared is refused. A test
  fails the build when an endpoint declares nothing, so a new endpoint
  can't ship open to every signed-in user. Nine overlapping role checks
  were replaced. See [Team Management](admin/team.md#roles) and
  [Permissions](development/permissions.md).
- Viewers no longer read retention, data usage or the AI budget (now
  `settings.read`, like the security settings).
- Superusers could read and change any organisation's data through the
  API (batches, post-mortems, issues, projects, including deleting them),
  and this wasn't audited. The quick start creates a superuser, so on an
  install with several organisations its operator could reach every
  tenant. Superusers and staff are now held to their own organisation like
  everyone else; install-wide operations use platform permissions.
- A test now calls every API route as another organisation's admin and
  superuser, and fails on any leak, so a new endpoint can't ship without
  the organisation filter.
- Ids sent in request bodies were not always checked against your
  organisation. A member could create a service in another
  organisation's project (`POST /api/services/…` with its id), subscribe
  to another organisation's project and receive its incident
  notifications, see another organisation's project names through an
  escalation rule, and attach another organisation's environment or
  cluster to a deployment. Every writable relation is now limited to your
  organisation, and a test fails the build when a new one isn't.
- A CI/CD binding could take over another organisation's GitLab project
  (the legacy record is shared per GitLab project id): binding the same
  pipeline id moved it, with a new token, to the binding's organisation,
  whose legacy webhook paths then received the other organisation's CI
  events. The record now stays with its organisation.
- Refused requests are recorded in the audit log (**Access Denied**,
  with the missing permission), once per user and path every 10 minutes.
  Audit entries now record the client address seen by your proxy, not an
  address the client wrote into `X-Forwarded-For`. Migration `Data 0053`.
- The Helm chart no longer publishes `/metrics/` on the ingress. It has
  no authentication by default, so on Helm installs anyone could read the
  install's request, analysis and AI-token counters (no organisation
  data). Prometheus scrapes it inside the cluster; see
  [Self-metrics](admin/self-metrics.md) to publish it with basic auth.
- The backend no longer has a `/images/` route. Nothing used it, and with
  `DEBUG=True` it served the backend directory, `.env` included.
  Production settings (`DEBUG` off) never served it.

### Fixed

- Uploaded organisation logos and profile photos never displayed on a
  production install (they were served only with `DEBUG` on, and on Helm
  only one backend pod had the file). Both are now stored in the
  database, resized to a small PNG. Migrations `Organisations 0013` and
  `Users 0012`: existing profile photos are imported from the media
  volume; existing organisation logos were never kept there and must be
  uploaded again.
- Uploading a profile photo now updates the page and the top bar
  straight away.
- On the analysis page, each issue shows its status, and its button reads
  **View issue** (it said "Open", which read like a status).
- Memory and CPU metrics answered with a server error when no metrics
  source was configured; they return an empty result now.
  `GET /api/settings/api-keys/<provider_id>/` returned a server error; it
  returns that provider's key (masked).

### Changed

- One shared cause is one issue. When DNS, a cache, a database, a
  certificate or one deploy breaks several services, SerOps raises one
  issue on the component where the cause lives and lists the others as
  "also affects", instead of one CRITICAL issue per service. Filtering
  issues by a service includes causes elsewhere that affect it.
  Migration `Data 0051` (new `affected_services` field).
- The SerOps mark in the sidebar is smaller.
- The login and profile responses list the user's `permissions`. The app
  shows buttons and settings pages from that list instead of its own copy
  of the role table: the Settings menu now only lists the pages a role can
  open, and role changes apply when the app next loads.
- Users (not only admins) can run a health check on an existing log or
  metric source, like verifying any other integration.

---

## [1.2.1] - 2026-10-19

Fixes found by testing SerOps' root cause analysis on twelve simulated
incidents: the AI now sees every data source a batch carries, and diff
line numbers survive redaction. Also the SerOps "SO" logo and corrected
Helm install docs. No migrations: set `SEROPS_VERSION=1.2.1` or
`--version 1.2.1`.

### Fixed

- The AI now sees all the incident data in a batch. Logs, metrics, code
  changes, CI results and traces were left out of the prompt whenever the
  organisation had no integration configured for that source, even though
  the batch carried them (OpenTelemetry traces, webhook commits and CI
  results, and alerts arrive without one). A source now counts as available
  when it is configured or the batch has data from it.
- Code diffs sent to the AI kept their hunk headers: the phone-number
  redaction turned `@@ -88,9 +88,9 @@` into `@@ -88,9 [PHONE],9 @@`,
  dropping the line numbers that tie a change to a stack frame.
- A rejected Gemini key ("API key not valid") is reported as an
  authentication error instead of an unknown one.
- Helm docs: the from-source install command failed (setting one field of
  `ingress.hosts` dropped its paths), and neither install explained how to
  use your own hostname; both now use a small values file.

### Changed

- The app uses the SerOps "SO" logo again (sidebar, sign-in pages, browser
  icons).

---

## [1.2.0] - 2026-10-18

A redesigned app, root cause analysis that reads the part of a diff the
incident points at, code diffs for every SCM provider, and redaction of
code before it reaches the AI. No database migrations and no new
environment variables: upgrade by setting `SEROPS_VERSION=1.2.0`
(Docker Compose) or `--version 1.2.0` (Helm).

### Added

- **The AI reads the part of a diff the incident points at.** Diff excerpts
  are chosen from the stack traces and error text in the batch's logs
  (Python, JavaScript/TypeScript, Java/Kotlin, Go, Ruby, PHP, C#): whole
  hunks around the named lines and functions, within a fixed budget of about
  3,000 tokens. Previously each file got its first 500 characters.
- **Diff text for GitHub, Bitbucket and Azure DevOps.** Only GitLab stored
  diff content before; the others stored file names and line counts only.
- **Azure DevOps repositories.** The repository picker lists Git
  repositories across the organisation, and bindings accept
  `organisation/project/repository`, so repositories named differently from
  their project work. The organisation saved on the integration now
  reaches every request.
- Redesigned app: grouped navigation (Integrations and Alerts & routing
  now have their own entries; Dashboard is **Overview**, Data is
  **Analyses**), an environment picker on every page, full-width pages,
  a single page header, compact settings controls, the SerOps logo, and
  dark mode across every page. The list of received traces is reachable
  from Settings → Distributed Traces and the ⌘K palette.

### Security

- Code diffs and commit messages are redacted (credentials, tokens, emails)
  before they reach the AI, like logs. If redaction fails, the diff text is
  left out. See [What SerOps reads from your repositories](security/data-protection.md#what-serops-reads-from-your-repositories).

### Fixed

- Correlations were dropped for a whole batch when an error log named a
  file and the batch had code changes.
- Settings → AI showed $0.00 spent this month when no budget cap was set.
- An open tab no longer shows an error after an upgrade; it reloads into
  the new version.
- Turning off deduplication, recent resolutions or auto-cleanup could not
  be saved.

---

## [1.1.1] - 2026-10-17

Fixes found by end-to-end testing of v1.1.0 on Kubernetes: Sentinel now
skips recurring errors, trace error spans are recognised, chat uses the
selected model, and deploy and notification webhooks are hardened.
Upgrade by setting `SEROPS_VERSION=1.1.1` (Docker Compose) or
`--version 1.1.1` (Helm).

### Fixed

- **Sentinel skipped almost nothing.** It compared log patterns with issue
  fingerprints (a different hash), so every window containing a warning or
  error counted as a "new error pattern" and went to the AI. Sentinel now
  remembers the warning/error patterns it has seen per project and
  environment (numbers, IDs and timestamps ignored) and forgets one after 6
  hours unseen, so recurring errors no longer trigger analysis while new
  or returning ones still do. The "issue regression" rule, which could
  never fire for the same reason, is removed.
- **Spans from OpenTelemetry JSON exporters lost their status and kind.**
  OTLP/HTTP JSON sends these as integers, which were ignored, so failing
  spans never counted as errors in the analysis.
- **AI chat always used Gemini,** whatever model was selected, and failed
  on installs without a Gemini key.
- **Argo CD and Flux deploy events could not authenticate.** Argo CD cannot
  compute the documented HMAC and Flux sends its signature in another
  header. Argo CD now sends the binding secret as a bearer token, and
  Flux's `generic-hmac` signature (`X-Signature`) is accepted. See
  [GitOps deploy events](integrations/gitops.md).

### Security

- **Slack and Teams channel URLs must be public https URLs,** checked when
  saved and again when sending, so an organisation admin cannot make the
  server call internal services or the cloud metadata endpoint.
- **Deploy webhooks refuse unsigned events.** A binding without a secret
  no longer accepts anything, and unknown bindings and bad signatures get
  the same answer, so binding IDs cannot be probed.

**Upgrade notes:** migrations `Data.0049` and `Data.0050` run
automatically. If you send deploy events from Argo CD or Flux, update their
configuration as described in [GitOps deploy events](integrations/gitops.md).

---

## [1.1.0] - 2026-10-17

A UI release: SerOps opens on what is broken and why, with an incident
page, ⌘K search, dark mode, phone layouts and WCAG 2 AA accessibility.
Upgrade by setting `SEROPS_VERSION=1.1.0` (Docker Compose) or
`--version 1.1.0` (Helm).

**Upgrade notes**

- No database migrations and no configuration changes.
- The issue list API gains optional filters (`project`, `environment`,
  `component`, `since_hours`); existing calls are unchanged.

### Added

- **The Overview opens on what's broken now:** the most severe open issue
  with why it is happening and what to do, plus the next ones, before the
  numbers. "All clear" when nothing is open.
- **Incident page:** a batch is titled by the AI's hypothesis, with
  Acknowledge (stops escalation for its open issues), Copy link, Draft
  post-mortem and Re-run analysis.
- **⌘K / Ctrl+K search:** jump to any page, open issue or project, start an
  investigation or switch theme from the keyboard (also in the top bar).
- **Dark mode that works everywhere,** and a **compact density** option in
  the profile menu.
- **Issues:** filter by time ("seen in the last 24 h / 7 / 30 days", API
  `since_hours`), a Last seen column, and when the list last refreshed.
- **UI quality checks in CI:** every main page is checked for accessibility
  (WCAG 2 AA, light and dark), phone layout and table alignment against the
  quick-start stack built from the commit, with screenshots in the report.
- **Issues side panel:** click any issue (or press Enter) to read its root
  cause, recommendation and correlations without leaving the list, then
  resolve, mute, acknowledge, open the analysis, investigate that time window,
  ask the AI or copy a link (`/dash/issues?id=…`).
- **Issues filters:** filter by project, environment and service; the severity
  and status tiles are now clickable filters; a result count shows what
  matches. The API's issue list accepts `project`, `environment` and
  `component` (the service).

### Fixed

- **Read-only demo:** every refused change now shows one friendly notice
  instead of a different error per page ("Error", "Rotation failed", a raw
  `demo_read_only` code), and Settings says up front that it is read-only.
- `/notifications` crashed; it is now a full page at `/dash/notifications`
  (the digest email links there).
- 89 English and 101 French interface texts were missing, so some labels
  showed raw keys (`common.active`) and French users saw English. A test now
  fails if a key is missing from either language.
- The timeline's lane toggles were unreadable (coloured text on grey).
- Browser tabs are titled per page ("Issues · SerOps") instead of all reading
  "SerOps".
- Profile and registration labels fell back to a serif font; the demo user's
  role reads "Read-only demo".
- Settings → General showed the same heading twice; Investigate now defaults
  to the production environment.
- Issues: rows show readable status labels, the root cause under the title
  and full service names; bulk actions only offer what applies to the
  selection; phones get one card per issue instead of a cut-off table.
- Tables on the batch page and in Settings → Audit log were narrower than
  the search bar above them (a Data-page style leaked onto every table).
- **Phones:** tables turn into one card per row (Data, Projects, Delivery,
  Traces, Investigate, Team, Audit log and more); the batch page, Dashboard
  charts, timeline and metrics no longer overflow or overlap.
- The Create Project dialog kept Save below the screen; the 7-day trend drew
  smoothed hills between whole counts (now bars); Recent AI analyses hid most
  items in a small scroll box; the investigation / alert badge sat in the
  Environment column (now a Trigger column); an empty batch showed an empty
  table.
- Typing `(` or `[` in the Data or batch log search crashed the page.
- In the live demo, Settings disables every change with an explanation
  instead of letting Save, Test or Rotate fail.
- The last rows' action menus on Issues were cut off.

### Accessibility

- The main pages pass an automated WCAG 2 AA check (axe) with no violations,
  down from 214: secondary text, badges, links and health tiles meet 4.5:1
  contrast; icon buttons, links and form fields have accessible names; the
  user menu's list structure and decorative charts are fixed.

---

## [1.0.3] - 2026-10-15

A security and feature release: SSO tenant isolation, **Investigate**
(on-demand analysis), and fixes that make scheduled and alert-triggered
analysis work on Kubernetes. Upgrade by setting `SEROPS_VERSION=1.0.3`
(Docker Compose) or `--version 1.0.3` (Helm).

**Upgrade notes**

- Migrations run automatically: `Users.0011` (drops the unused SAML and
  realm fields), `Data.0048` (investigations, batch `trigger`; existing
  alert batches are tagged), `notifications.0007`.
- **Helm installs:** scheduling and AI analysis never ran before this
  release (see Fixed). After upgrading, drop the stale scheduler backlog
  once: `kubectl exec deploy/<release>-celery-worker -- celery -A api purge -Q normal -f`.
- A Helm install with `django.publicUrl` unset now derives `API_URL` from
  the first ingress host (https when TLS is configured).

### Security

- **SSO could sign in as a member of another organisation.** The SSO
  callback matched the email the identity provider returned against every
  user, so an admin who pointed their organisation's SSO at a provider they
  control could sign in as anyone. It now signs in only members of the
  organisation that started the flow, refuses inactive users and emails the
  provider marks unverified, and checks SSO is still switched on.
- **The login and SSO endpoints revealed which emails have an account.**
  Login answers an unknown email and a wrong password the same way, and SSO
  sign-in gives one answer whenever SSO is not available.
- **SSO sign-in showed internal errors.** An organisation without security
  settings got `500 "SecuritySettings matching query does not exist."`.

### Added

- **Investigate.** Analyse a time window now, from the sidebar, a
  deployment on the dashboard ("Investigate") or a batch ("Re-run
  analysis"). Same pipeline as scheduled analysis; Sentinel never skips
  it, it reads the whole window, and it notifies only the requester unless
  routing is opted in. Limited to two running and ten an hour per
  organisation. See [Investigate](user-guide/investigate.md) and the
  `/api/data/investigations/` API. Migration `Data.0048`.
- Batches carry `trigger` (`scheduled`, `alert`, `manual`), shown as a
  badge on alert and investigation batches.
- `DEMO_ONLY_LOGIN=true`, for a public demo host: the login page shows only
  "Try the live demo", and password login, SSO and password reset are
  refused server-side.
- Settings → Security shows the redirect URI to register at the identity
  provider.

### Changed

- "Try the live demo" appears only where a demo user is seeded.
- A failed SSO sign-in returns to the login page with a message instead of
  a JSON error.
- SAML settings are removed (migration `Users.0011`). SAML sign-in never
  worked; use OpenID Connect, which Okta, Entra ID, Google and Keycloak all
  support. Organisations set to SAML have SSO switched off.
- The unused SSO "Realm" field is removed; the discovery URL already names
  the realm.
- **Helm:** the chart now sets `API_URL` and `REACT_URL` from the ingress
  host (or `django.publicUrl`). They were unset, so the SSO redirect URI
  read `None/auth/sso/callback` and account activation emails failed.

### Fixed

- **Helm: no batch was ever scheduled or analysed.** The worker consumed
  only the `high_priority` and `celery` queues, while the scheduler runs on
  `normal` and AI analysis on `background`, so those tasks waited forever.
  The worker now always consumes all four queues, including on releases
  upgraded with `--reuse-values`. Periodic tasks now expire after one
  interval, so a backlog is not replayed. After upgrading an existing Helm
  install, drop the stale scheduler backlog once:
  `kubectl exec deploy/<release>-celery-worker -- celery -A api purge -Q normal -f`.
- **Batches could be linked to another organisation's project.** The
  pipeline looked the project up again by name, and names are only unique
  within an organisation. It now uses the project it was given.
- **Alert-triggered analysis never ran.** The alert's environment reached
  the pipeline as text and crashed it. Alert batches are now created,
  tagged `alert` and linked to their alert exactly.
- **The scheduler skipped data after an alert batch.** The next scheduled
  window started at the alert batch's creation time; minutes before the
  alert window were never analysed. Scheduled windows now continue from
  the previous scheduled batch's end, per deployment.
- Settings → Security showed saved SSO settings as empty after a reload.
- SSO sign-in could not complete on a plain-http install: the handoff
  cookie was always `Secure`, so the browser dropped it. It is `Secure`
  whenever the install is served over https.

---

## [1.0.2] - 2026-10-14

A bug-fix release. Upgrade by setting `SEROPS_VERSION=1.0.2` (Docker
Compose) or `--version 1.0.2` (Helm). No migrations.

### Fixed

- **Helm: the backend never became ready.** The chart set `ALLOWED_HOSTS`
  to the ingress host only, but the kubelet's health checks connect by pod
  IP, so Django answered 400 and the backend restarted in a loop on every
  install. The checks now send `Host: localhost`, which the chart always
  allows.
- **Helm: settings-only upgrades kept the old settings.** Backend and Celery
  pods now restart when the chart's ConfigMap or Secret changes.
- The 7-day trend on the dashboard now includes today.
- The root cause legend shows category names instead of 0, 1, 2.
- AI feed summaries no longer stop at a dot inside a word ("v2.3.4").
- The correlation rate counts an issue linked to both a deploy and a metric
  once.
- Recent deployments names the CI a service is bound to when it has no runs
  yet.
- The cluster list loads after login; it was requested on the login page
  and never retried.
- Settings → Security no longer reports an error on a new organisation's
  first visit.
- The Critical card reads "All clear" when there are no critical issues.

### Changed

- The Helm chart prints next steps after `helm install`.
- Users without an avatar get their initials instead of a stock photo; the
  unused template images are removed.

### Upgrade notes

- Helm users on 1.0.1 must not upgrade with `--reuse-values` alone: it
  keeps 1.0.1's health-check settings. Pass your values again, or use
  `--reset-then-reuse-values` (Helm 3.14+).

---

## [1.0.1] - 2026-10-13

A security and bug-fix release. Upgrade by setting `SEROPS_VERSION=1.0.1`
(Docker Compose) or `--version 1.0.1` (Helm); the database migration runs on
start.

### Security

- **Integration secrets are encrypted and write-only.** Credentials kept in an
  observability integration's `extra_config` (Datadog `api_key` and
  `app_key`, bearer tokens for Prometheus, VictoriaMetrics and Mimir, and
  similar) were stored in plain text and returned by the integrations API to
  every member of the organisation, viewers included. They are now encrypted
  at rest and never returned; responses list which ones are set in
  `secret_fields_set`. Migration `integrations.0010` encrypts existing rows.
- **AWS CloudWatch never uses the server's own AWS credentials.** An
  integration without an access key used to fall back to the host's
  environment, instance profile or pod role. Both halves of the key are now
  required, as Google Cloud and Azure already required their own credentials.
- **The backend refuses to start while a secret still holds the `change-me`
  placeholder** from `.env.example`.

### Fixed

- **AWS CloudWatch works.** The AWS SDK (`boto3`) was missing from the image,
  so the integration could not load in 1.0.0, and the keys entered in
  Settings were saved under names the adapter did not read. The access key ID
  is now the integration's username and the secret its (encrypted) password;
  Settings and the onboarding wizard ask for region, key ID and secret.
- The Distributed Traces settings entry is always visible, so OTLP ingest keys
  can be created before any trace exists.
- The SAML option is gone from Security settings: SAML has no login flow yet.
  Use OpenID Connect.
- Chat labels replies with the provider's display name ("Google Gemini"
  instead of "gemini").
- Documentation URLs without a trailing slash no longer redirect out of
  `/docs`.

### Changed

- **Open registration closes automatically** once the first organisation
  exists. `REGISTRATION_ENABLED` unset means automatic; set it to `True` to
  keep sign-up open for everyone, or `False` to close it from the start.
- Quick start: images are pinned with `SEROPS_VERSION`, migrations run on
  start, and localhost is served over HTTPS by Caddy.

### Upgrade notes

- **CloudWatch integrations created on 1.0.0 must be edited once**: open
  Settings → Global Integrations and enter the access key ID and secret
  access key again. The fields saved by 1.0.0 were never read.
- **If you rely on open sign-up**, set `REGISTRATION_ENABLED=True` before
  upgrading; otherwise new accounts are by invitation once an organisation
  exists.

---

## [1.0.0] - 2026-10-11

First public release: images `ghcr.io/getserops/backend:1.0.0` and
`ghcr.io/getserops/frontend:1.0.0`, Helm chart
`oci://ghcr.io/getserops/charts/serops` 1.0.0. The entries below are what
changed between 0.9.0 and 1.0.0.

### Added — Notification delivery model

SerOps notifications now follow the Grafana / Alertmanager / Sentry
pattern: **one uniform table of delivery targets** plus **one routing
table** that decides which targets fire for which incident.

- **Settings → Delivery Channels** replaces Settings → Notifications.
  Email, Slack, Microsoft Teams, PagerDuty, and OpsGenie are all
  channel *kinds* in a single table. Email is no longer a special
  case with its own page. Recipients for an email channel live in the
  channel's `extra_config.to` (single address, list, or
  comma-separated string).
- **Settings → Routing Rules** is new. Each rule declares a matcher —
  minimum severity, environments, services, event types, all AND-ed,
  with an empty value meaning "no filter on this axis" — and a set of
  target channels. The dispatcher walks every active rule, takes the
  union of matching targets, and de-duplicates so a channel matched by
  several rules is still contacted once.
- **Per-organisation alert-ingest secret** (rotate from Settings →
  Delivery Channels). Inbound Alertmanager / Grafana / Datadog
  webhooks authenticate with `Authorization: Bearer <secret>`. The
  plaintext is shown exactly once on rotation; SerOps stores only its
  SHA-256 hash. Deployments that used the global
  `ALERT_WEBHOOK_SECRETS` setting keep working — the per-org secret
  takes precedence only when set.

### Added — Distributed-trace evidence in root-cause analysis

- Trace spans now reach the AI prompt as first-class evidence.
  A batch whose window contains a slow or failing span gets that span
  cited by ID in the resulting hypothesis, letting the analysis name a
  database lock or an upstream timeout instead of stopping at the
  surface symptom.

### Added — Quality and accessibility test infrastructure

- **Real-prod gauntlet** (`backend/tests_gauntlet/`): 68 synthetic but
  realistic batches covering PII leakage, prompt injection,
  cross-tenant isolation, Sentinel edge cases, provider failure,
  100k-event volume noise, multi-hop cascades, misleading CI/CD
  signals, and log-format chaos. See
  [Testing](development/testing.md).
- **UI invariants** (`frontend/tests/e2e-invariants/`): a Playwright
  suite asserting no console errors, no object-coercion artefacts in
  rendered text, dark-mode legibility, mobile layout integrity, i18n
  completeness, and zero critical `axe-core` accessibility violations.

### Changed

- **Batch re-analysis is now explicit about intent.** The batch list
  offers *Re-run primary analysis* (rewrites the batch's primary
  hypothesis and refreshes its issues) separately from *Compare
  against another model* (records a second opinion without touching
  the primary). Previously "Re-Analyze" only ever did the latter, so
  it appeared to do nothing.
- **Analysis comparison and promotion.** A batch with more than one
  analysis shows them side by side; any alternative can be promoted to
  primary, which re-runs issue de-duplication so existing triage state
  survives.
- **Escalation is controlled by rules alone.** The organisation-wide
  `escalation_enabled` toggle is gone; escalation now happens when an
  `EscalationRule` matches, and does not when none does.
- **Correlation confidence is calibrated.** HIGH / MEDIUM / LOW now
  have documented meanings tied to explicit time-window and
  sample-count thresholds rather than ad-hoc scoring.
- **Batch Detail is a root-cause page, not a log dump.** The AI
  hypothesis, detected issues, and evidence tabs lead; raw logs sit
  below in a real table with timestamp, level, and service columns.

### Fixed

- **Correlations no longer disappear on batches without a deployment
  chain.** Staged code changes are used as evidence when no
  `Deployment` record links them, restoring commit correlation for
  self-hosters who push code events directly.
- **A failed AI call no longer leaves the UI spinning.** Batches whose
  analysis fails now record a terminal state, so the detail page shows
  the error instead of an indefinite loading indicator.
- **Alert-to-project resolution prefers wired projects.** When several
  projects share a service name, the one with SCM and CI/CD
  integrations connected wins over an empty placeholder.
- **Transient AI provider errors are retried** with exponential
  backoff instead of failing the batch on the first 5xx.
- **The AI hypothesis renders as prose.** A serialisation bug could
  store the raw analysis object in the narrative field, producing a
  wall of braces on the batch detail page.
- **Mobile layout** no longer scrolls horizontally on the dashboard,
  batch list, issues list, or batch detail.
- **Accessibility**: labelled every previously unlabelled search
  input, checkbox, filter select, and icon-only button across the
  batch and issue lists.

### Removed

- **`org_settings.NotificationSettings`** and its
  `/api/settings/notifications/` endpoints. Delivery configuration
  moved to `notifications.IncidentNotificationChannel` (see
  *Added — Notification delivery model* above). Existing email, Slack,
  and Teams settings are migrated automatically into channel rows on
  upgrade, and a catch-all routing rule is created per organisation so
  delivery behaviour is unchanged. The legacy
  `/dash/settings/notifications` and `/dash/settings/incident-channels`
  URLs redirect to `/dash/settings/delivery`.

### Documentation

- Corrected container names throughout: services are
  `serops-postgres`, `serops-redis`, `serops-backend`,
  `serops-frontend`, and `serops-caddy` (hyphens, not underscores)
  since the RFC-compliance rename.
- Clarified that **AI provider keys are configured in the UI only**
  (Settings → AI → API Keys) and are never read from environment
  variables — a shared env-var key would pool quota and billing across
  organisations on a multi-tenant self-host.

---

## [0.9.0] - 2026-09-07

### Added — Universal Deployment Topology (Batches 47-55)

- **`ProjectDeployment` model**: One row per (environment × cluster × region × namespace) instance of a project. Multi-region, multi-cluster, and namespace-partitioned projects now analyse each copy independently. See [Deployments](user-guide/deployments.md).
- **`IntegrationScope` model + `priority_tier`**: Observability integrations now carry four scope dimensions (cluster, environment, region, namespace) plus a three-level priority tier (`primary` / `fallback` / `tertiary`). Match-scoring routes each deployment to its most specific integration, with tier-based failover on adapter errors.
- **Batch pipeline switch**: `create_batches_for_all_projects` now iterates `project.deployments.filter(is_active=True)` instead of environments; batches carry a `deployment` FK so pipeline output is scoped correctly.
- **Multi-row Observability panel**: Settings → Observability now lists all integrations per capability with tier badges + scope pills + health status. Add / edit / delete inline.
- **`DeploymentContext` (frontend)**: Composed filter across cluster / environment / region / namespace / deployment, persisted as a single JSON blob in `localStorage`. Dashboard, batches, and analytics all forward the composed filter to the backend. Legacy `ClusterContext` import path preserved via re-export shim.
- **Deployments API**: `GET/POST/PATCH/DELETE /api/projects/deployments/` + `GET /api/projects/deployments/suggest/?cluster={id}` for post-cluster-registration flows.
- **Pre-creation Sentinel gate**: Sentinel decisions can now short-circuit batch persistence (`should_skip_batch_pre_creation`), preventing multi-region × multi-env × N-project fanouts from writing hundreds of noise batch rows per hour. Opt-out via `SentinelConfig.pre_creation_gate_enabled` for audit-trail-first users.
- **Progressive disclosure**: Project detail page auto-hides the Deployments tab when a project has ≤ 1 deployment (SMB projects never see the concept). Multi-deployment projects get a full tabbed view.
- **58 new backend tests** across `ProjectDeployment`, `IntegrationScope`, scope matching, tier-sliced uniqueness, failover chain, and pre-creation gate. 8 new Vitest specs for `DeploymentContext`.

### Migration notes

- Zero user action required. Data migrations seed one `ProjectDeployment` per (project × active env × project.cluster) and one `IntegrationScope` per existing integration (mirroring today's cluster field). Post-save signals keep new rows in sync.
- Backwards compatibility: `useCluster()` hook is a thin alias for `useDeployment()`, legacy `serops.cluster.selected` localStorage key is migrated on first read, and `_best_integration()` still accepts the old `cluster=` kwarg alongside the new `deployment=` kwarg.

---

## [Unreleased] - 2026-02-22

### Added
- **Per-Organisation Batch Interval**: Batch generation interval is now configurable per-organisation from **Settings > Data** (5 min to 12 hours). Default changed from 10 to 15 minutes. The old `BATCH_GENERATION_INTERVAL` env var remains as a system-wide fallback.
- **Interval-Aware Scheduler**: Celery Beat now ticks every 1 minute (`BATCH_SCHEDULER_TICK_RATE`) and checks each organisation's configured interval before dispatching batch creation tasks.
- **Comprehensive API View Tests (181 tests)**: Full test coverage for all major view endpoints across the backend:
    - **Middlewares** (29): RBAC permission classes, subscription middleware, query timeout, permission backend.
    - **Organisations** (20): Onboarding status/skip/reset views, model methods, admin-only enforcement.
    - **Data** (55): Batch CRUD, analytics (issue stats, trends, system health), dashboard (MTTR, sentinel, correlations), settings (security, audit log, retention), metrics.
    - **Projects** (45): Project CRUD, service management, SCM/CICD binding lifecycle, webhook receivers (GitLab/GitHub HMAC validation).
    - **Services** (20): Polymorphic ServiceViewSet, SCM/Infra/Custom sub-ViewSets, write-only credential fields.
    - **Integrations** (15): ObservabilityIntegration CRUD, health check, available providers, org isolation, duplicate provider constraint.
- **Local Test Database**: New `api/test_settings.py` with local PostgreSQL container for stable, fast test runs (2.3s for full suite).

### Fixed
- **Test Suite Auth**: Fixed 40+ test failures caused by tests using DRF `Token` model while the project uses Knox authentication. All tests now use `force_authenticate()`.
- **Test Fingerprint Constraints**: Fixed 9 test errors from Issue creation without fingerprints violating the `unique_open_issue_per_fingerprint_org` constraint.
- **Race Condition Test Resilience**: Added UUID-based unique names and retry-on-deadlock teardown to `TransactionTestCase` tests for stable runs on remote databases.

---

## [Unreleased] - 2026-02-20

### Fixed
- **Webhook Secret Lifecycle**: `CICDBinding.webhook_secret` is now auto-generated on creation — every binding has a secret from the start.
- **Webhook URL Mismatch**: GitLab webhook registrations now use per-binding URLs (`/webhooks/gitlab/{binding_id}/`) with the secret token, instead of the old generic `/gitlab/webhook/` path that couldn't resolve bindings.

### Added
- **`setup-webhook` Action**: New `POST /api/projects/cicd-bindings/{id}/setup-webhook/` endpoint to register webhooks with CI/CD providers automatically. Supports GitLab, GitHub, and Bitbucket API registration; returns manual config URL for Jenkins and Azure DevOps.
- **Payload-Based Binding Resolution**: Legacy webhook URLs (without `binding_id`) now fall back to resolving the binding from the payload's `project.id` field, ensuring backwards compatibility.
- **Legacy GitLab Webhook Route**: Added `/webhooks/gitlab/` route for existing webhooks registered with the old URL pattern.

---

## [Unreleased] - 2026-02-19

### Sentinel Tiered Intelligence (Phase 2 & 3)
- **Active Gating**: Sentinel now gates AI analysis — quiet batches skip AI when active mode is enabled, saving ~80-90% of AI API calls.
- **Per-Org Configuration**: New `SentinelConfig` model with `active_mode` toggle and threshold overrides (error spike multiplier, z-score threshold, max quiet batches).
- **Settings UI**: New **Settings → Sentinel** page with active mode toggle and threshold controls.
- **Sentinel Stats API**: New `GET /api/data/analytics/sentinel/` endpoint returning decision distribution, skip rate, and estimated token savings.
- **Dashboard Card**: New "Sentinel Intelligence" card on the dashboard showing AI skip rate, decision breakdown, and savings summary.
- **Batch List Badges**: Colored sentinel decision badges (alert/quiet/first/shadow) in the batch list table.
- **Forced Periodic Safety Net**: Even in active mode, AI is forced after N consecutive quiet batches (configurable, default 12).
- **AI Analysis Tracking**: `record_ai_analysis()` resets quiet counters after successful AI completion.
- **35 Tests**: Comprehensive test coverage for sentinel config, active gating, stats API, and model tests.

---

## [Unreleased] - 2026-02-16

### Deduplication Hardening
- **Database-Level Uniqueness**: Partial unique constraint on `(fingerprint, project)` for OPEN/MUTED issues — prevents duplicate issues at the DB level, not just application logic.
- **Race Condition Fix (TOCTOU)**: `select_for_update()` + `F()` expressions with IntegrityError retry loop — concurrent Celery workers can no longer create duplicate issues.
- **Organisation Isolation**: All log deduplication calls now pass the `organisation` filter, preventing cross-tenant dedup leakage.
- **Distributed Task Locking**: Celery batch tasks use Django cache-based locks (`cache.add` atomic set-if-not-exists) to prevent overlapping runs.
- **Time-Windowed Log Dedup**: `deduplicate_logs()` now respects `time_tolerance_seconds` — identical errors are only grouped when they occur within the tolerance window.
- **Scalability**: Log uniqueness filter uses `fetchmany()` chunked iteration + 30-day lookback cap to prevent unbounded memory growth.
- **SQL Injection Prevention**: `_escape_like()` escapes `%`, `_`, `\` in project names used in ILIKE queries.
- **Legacy Cleanup**: Removed dead code in `Data/utils/` (old `deduplicate_logs` and `remove_duplicate_logs`).

### Performance (Phase 2)
- **Database Indexes**: Added composite indexes on Issue model for common query patterns (100x query speedup).
- **ServiceHealthView N+1 Fix**: Replaced per-service `.count()` queries with `.aggregate()` — 75% query reduction, dashboard 90% faster (3-5s to <500ms).
- **Redis Caching**: Dashboard and stats views cached with 5-15 min TTL. Cache invalidation on Issue save/delete. 80%+ cache hit rate.
- **Aggregation Optimization**: RecommendationStatsView uses database `COUNT()` instead of Python loops — memory usage from 1GB to <10MB.
- **Celery Worker Concurrency**: Configurable concurrency, 6x faster batch processing (25 min to 3-4 min).
- **Task Routing & Priorities**: Separate Celery queues for analysis, ingestion, and notifications. Priority-based scheduling.

### Fixed (Phase 1)
- **Undefined Variable Bug**: Fixed `cpu_metrics` undefined in `Data/tasks.py` causing crashes during batch processing.
- **Missing Retry Logic**: Added exponential backoff retry (3 attempts) to all batch creation Celery tasks.
- **N+1 Query in Deduplication**: Optimized issue deduplication — 10x query speedup, 90% memory reduction.
- **Race Condition in Issue Dedup**: Added atomic operations with row-level locking to prevent duplicate issues.
- **Sequential Batch Processing**: Batch creation now runs in parallel via Celery (5x speedup).
- **AI Cost Tracking**: New `AITokenUsage` and `OrganisationAIQuota` models for token usage tracking and monthly quota enforcement.

### Added
- **Provider Encryption Improvements**: Updated credential encryption in provider integrations.

---

## [Unreleased] - 2026-01-24

### Added
- **AI Provider Extensibility**: Plugin-based architecture to support any AI provider via adapters.
- **Provider Management UI**: New **Settings > AI > Manage Providers** section to:
  - Add custom providers (e.g., Local Ollama).
  - Configure adapters (Gemini, Claude, OpenAI Compatible).
  - Set custom API keys and Base URLs.
- **Multi-Provider Support**: Native integration for **Anthropic Claude**, **DeepSeek**, and **Google Gemini**.
- **Dynamic Model Selection**: Chat and Batch Analysis dropdowns now dynamically list all active providers.

### Fixed
- **Provider Save Error (405)**: Fixed `PUT` method support in provider settings API.
- **Missing Models**: Fixed `AvailableModelsView` to include system-wide active providers even without custom config.
- **Batch Analysis Auth**: Fixed `batch.project` attribute error in async tasks.
- **Log Noise**: Clarified that 403 errors in logs are due to harmless demo data.

---

## [Unreleased] - 2026-01-20

### Added
- **Add Service Wizard**: New 3-step guided flow for connecting services.
  - **Step 1: Choose Type** - Visual cards for Application, Infrastructure, or Custom services.
  - **Step 2: Connect Code** - Seamless Integration -> Repository selection with smart defaults.
  - **Step 3: CI/CD** - Optional pipeline configuration step.
  - **Auto-Fill**: Service Name is automatically extracted from repository name (e.g., `docs` from `group/docs`).
- **Integrations UI Overhaul**: Modernized `Settings > Integrations` page.
  - **Grid Layout** - Clean, visual cards for all supported providers.
  - **Badge Status** - Clear Active/Inactive indicators.
  - **Coming Soon** - Placeholders for future integrations (JIRA, Slack, etc.).

### Fixed
- **Service Creation**: Standardized `service_type` validation (unified `application` type for all SCM providers).
- **Repository Loading**: Fixed `getRepos` API call and improved response parsing (handles array, paginated, and direct object formats).
- **Legacy Cleanup**: Removed deprecated Add Service modal and cleaned up unused code.

---

## [Unreleased] - 2026-01-17

### Added
- **Smart Issue Deduplication (v3)**: AI now classifies errors with `error_class` and `error_target` for more precise issue grouping.
  - 20 error categories: COMMAND_NOT_FOUND, MODULE_NOT_FOUND, CONNECTION_REFUSED, AUTH_FAILED, TEST_ASSERTION, etc.
  - Different errors of the same type now create separate issues (e.g., `chmod9` vs `chmod10` not found)
  - Backward compatible: existing issues unchanged, new issues get enhanced classification

### Fixed
- **CI/CD Trace Storage**: Traces now update existing ES documents instead of creating duplicates.
- **Date Value Out of Range**: Fixed anomaly detection crash when metric timestamps are invalid.

---

## [Unreleased] - 2026-01-13/14

### Added
- **Robust Deployment Sync**: Direct GitLab API sync fallback for webhook failures, periodic sync every 10 minutes via Celery beat.
- **CI/CD Trace Capture & Display**:
  - Full job traces stored in Elasticsearch with preprocessing
  - Traces displayed in batch detail UI with "--- Job Output ---" section
  - Preprocessed `trace_errors` field (max 20 error lines) for AI token efficiency
- **Code Changes Enhancement**:
  - `service_name` field shows which service each commit belongs to
  - Gray badge in Code Changes UI displaying service name
  - Full diffs included in batch data (truncated to 500 chars per file for AI)
- **Dynamic Service Filtering**: CI/CD logs now show actual service name (backend/frontend) in dropdown filter instead of hardcoded "CI/CD".
- **AI Analysis Improvements**:
  - `repair_json()` helper for robust JSON parsing
  - CI/CD Pipeline Outputs section added to AI prompt for failed job correlation

### Fixed
- **405 Method Not Allowed**: Fixed `/api/data/batches/reanalyze/` endpoint (URL pattern ordering).
- **Tuple Unpacking Error**: Fixed `reanalyze_batch_with_model` task.
- **Trace Storage Bug**: Fixed `job_instance.log` → `job_instance.logs` field name.
- **Environment Import**: Fixed `detect_environment_generic` import for trace indexing.

---

## [Unreleased] - 2026-01-12

### Added
- **Issue Deduplication v2**: Intelligent fingerprint-based deduplication to prevent duplicate issues across batches.
  - 25+ issue types (MEMORY_HIGH, CPU_HIGH, DATABASE_ERROR, API_ERROR, etc.)
  - Scope-based classification (SERVICE, INFRASTRUCTURE, PIPELINE)
  - Component normalization for consistent fingerprinting
  - Tiered matching with infrastructure promotion
  - Intra-batch deduplication
- **Issue Management Actions**: Manual issue lifecycle control.
  - **Resolve** - Mark issues as fixed (auto-reopens if same fingerprint detected)
  - **Mute** - Suppress notifications for 1/7/30/90 days or forever
  - **Reopen** - Bring back resolved or muted issues
- **Enhanced Issues Table**: New columns and UI improvements.
  - Type column (MEMORY_HIGH, API_ERROR, etc.)
  - Component column (affected service)
  - Occurrence count badge (2×, 5×)
  - Status column (OPEN, MUTED, RESOLVED)
  - Action buttons (resolve, mute, reopen)
- **New Filters**: Status filter (Open, Muted, Resolved) added to Issues page.
- **New API Endpoint**: `POST /api/data/issues/{id}/{action}/` for resolve, mute, reopen actions.

### Fixed
- **Legacy Batch Compatibility**: Batches analyzed before v2 now fall back to parsing `analysis_text` JSON.
- **Issues link regression**: Fixed batch-specific issues page showing 0 issues for legacy batches.
- **Component Identification**: AI now uses `service_name` from log/code change metadata instead of guessing from log content.

---

## [Unreleased] - 2026-01-07

### Added
- **Environment-Based Data Isolation**: Batch creation now runs per-environment (development, staging, production) with user-defined branch patterns.
- **Project Environments UI**: New section in "Create Project" modal with:
  - Editable branch patterns per environment
  - Add custom environments (e.g., qa, uat)
  - Remove custom environments (default 3 cannot be removed)
- **Environment Badge in Data Page**: Color-coded badges (🟢 Production, 🟡 Staging, 🔵 Development) in batch list.
- **Batch Creation Safeguards (3-Level Protection)**:
  - L1: Skip projects with 0 services
  - L2: Skip batches with 0 data points (logs + cicd + changes + metrics)
  - L3: Skip AI API call if batch has no meaningful data
- **API Enhancement**: Environment filter parameter added to batch list endpoint (`GET /api/data/batches/?environment=development`).

### Fixed
- **Project Isolation Bug**: Fixed issue where projects without services were creating batches and consuming AI API quota.
- **Empty Batch Prevention**: Batches are no longer created for environments with no data.

### Removed
- **Metrics Page Environment Filter**: Removed redundant filter (metrics are host-level, not environment-specific).

---

## [Unreleased] - 2026-01-04

### Added
- **Enhanced Batch Re-Analysis**: Multi-select batches and re-analyze with different AI models (Gemini, DeepSeek).
- **Model Comparison**: Store analysis history per batch, enabling side-by-side comparison of results from different AI models.
- **Action Dropdown Menu**: New dropdown in Data page with options: "Re-Analyze with Gemini", "Re-Analyze with DeepSeek", "Chat about Batch", "Compare Model Results".
- **New API Endpoints**:
  - `POST /api/data/batches/reanalyze/` - Queue re-analysis for selected batches with specific model.
  - `GET /api/data/batches/<batch_id>/history/` - Get analysis history for model comparison.
- **Backend**: Added `analysis_history` JSONField to AIAnalyzedBatch model for storing multiple analysis results.
- **Celery Task**: New `reanalyze_batch_with_model` task for background re-analysis.

---

## [Unreleased] - 2026-01-03

### Added
- **Multi-Tenancy Metrics Isolation**: Metrics now filtered by `org_id + environment + project_id` for complete tenant isolation.
- **Organisation-Level Deployment Filtering**: Added `organisation_id` parameter to `DeploymentService.get_deployments_for_batch()` for query-level org isolation.

### Fixed
- **Deployment Webhook**: Now captures ALL pipeline statuses (pending, running, failed, success) instead of only successful ones.
- **CI/CD Logs Security**: Removed dangerous wildcard fallback (`ci_cd-logs-*`) that could leak cross-project data.
- **Environment Detection**: Moved environment detection before metrics fetch to ensure correct filtering.

### Security
- **P1 Fix**: Code Changes now query-filtered by organisation at database level (prevents cross-org data in memory).
- **P2 Fix**: CI/CD logs query skipped entirely if no project name (prevents wildcard data leakage).

---

## [Unreleased] - 2026-01-01

### Added
- **GitLab-Style Settings UI**: Refactored major settings pages (`General`, `Team`, `Notifications`, `AI`, `Data`, `Security`, `Integrations`) to use a consistent, collapsible section layout.
- **Localization (i18n)**:
    - Complete French translations for "System Health" Dashboard, Metrics, and Charts.
    - Added missing translation keys for Notification Panel and Settings.
- **Error Handling**: Improved error reporting for Organization Logo upload (now shows specific backend error messages).

### Fixed
- **Dashboard UI**:
    - Fixed "100%" text overlap on System Health gauge chart by adjusting font size and position.
    - Resolved mixed English/French text on Dashboard cards (MTTR, Status, Trends).
- **Data Page**:
    - Fixed pagination logic error where filtering by "All Projects" failed due to string mismatch.
- **Issues Page**:
    - Corrected "Errors" column alignment to be left-aligned (`text-start`).
- **Notification System**:
    - Fixed "Unread" count pluralization issue (e.g., "19 Unread").
    - Fixed Notification Settings toggle switches visibility (was hidden due to missing `display: block`).
    - Fixed `NotificationPanel` interactivity and navigation.

### Changed
- **Styling**: Centralized `NotificationPanel` styles into `NotificationPanel.css`.
- **Refactoring**: Updated multiple components to use `react-router-dom` for smoother navigation.

