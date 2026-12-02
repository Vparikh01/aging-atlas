# The Aging Atlas

Thirty older adults describing independence in their own words.

The Aging Atlas puts older adults' own stories behind research on aging. Thirty people, ages 66 to 84, from four senior living communities, each answered the same four questions in a short recorded interview and then completed a loneliness survey (the UCLA Loneliness Scale short form, ULS-8). The interviews, the survey answers and the scoring rules are published here as an open dataset, along with a small site for reading and exploring them.

Founded and led by Vihaan Parikh.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | Home page |
| `stories/` | One page per participant (`p01` to `p30`) plus a browsable list with topic filters |
| `data/` | The data page, the explorer, and the downloadable files below |
| `about/` | How the interviews, de-identification, transcription and scoring were done |
| `_astro/`, `explorer.js`, `logo.svg`, `favicon.svg`, `photos/` | Styles, scripts and images used by the site |

### Data files

| File | Contents |
| --- | --- |
| `data/aging-atlas-participants.csv` | One row per participant: age band, gender, background, household, interview format, ULS-8 item scores and totals, and any cleaning notes |
| `data/aging-atlas-uls8-items.csv` | One row per survey item per participant: the statement, what the person said, how it was coded, and any cleaning decision |
| `data/aging-atlas-transcripts.txt` | All 30 interview transcripts, word for word |
| `data/explorer.json` | Data used by the interactive explorer |

## The interviews

Everyone was asked the same four questions in the same order:

1. To start, can you tell me a bit about where you grew up and what your life was like back then?
2. What does a regular day look like for you now? What are the things you do for yourself?
3. Has there been a time when something got harder to do on your own? What happened?
4. If the people who design things or make decisions for older adults could hear one thing from you, what would you want them to know?

## Privacy

The data follows the UK Data Service's guidance for interview data: change anything that could identify someone and leave the rest as it was said. People are listed by number (P01 to P30). Names in the transcripts are replaced with tags like `[husband]` or `[hometown]`. Ages are shown in five-year bands, and time in the US as under 30 years or 30 or more. Exact ages, exact interview dates, health conditions, past jobs and interviewer notes are left out completely.

## Limits

This is 30 short interviews with people who weren't chosen at random. It shows what these people talked about and how lonely they said they felt. It doesn't tell you how common any of it is among older adults in general.

## Viewing the site

The site is plain static HTML with relative links, so there is nothing to build.

- **Locally:** from this folder run `python3 -m http.server` and open http://localhost:8000.
- **GitHub Pages:** in the repository's Settings, open Pages, choose "Deploy from a branch", and pick the `main` branch and the `/ (root)` folder. The `.nojekyll` file is required so the `_astro/` folder is served.

## Reference

Hays, R. D., & DiMatteo, M. R. (1987). A short-form measure of loneliness. *Journal of Personality Assessment, 51*(1), 69–81.

## License

The Aging Atlas, including its interview transcripts, survey data and site content, is licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may share and adapt it for any purpose, as long as you give appropriate credit.

Suggested credit: *Parikh, V. (2026). The Aging Atlas: life-story interviews and loneliness survey data from 30 older adults.*
