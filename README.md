# The Aging Atlas

The Aging Atlas puts older adults' own stories behind research on aging. Thirty people, ages 66 to 84, from four senior living communities, each answered the same four questions in a short recorded interview and then completed a loneliness survey (the UCLA Loneliness Scale short form, ULS-8). The interviews, survey answers, and scoring rules are published here as an open dataset.

Led by Vihaan Parikh.

## Repository Structure

| Path | Contents |
| --- | --- |
| `index.html` | Home page |
| `stories/` | One page per participant (`p01` to `p30`0; browsable list with topic filters |
| `data/` | Data page, explorer, and downloadable files |
| `about/` | How the interviews/de-identification/transcription/scoring were done |
| `_astro/`, `explorer.js`, `logo.svg`, `favicon.svg`, `photos/` | Styles and images used by the site |

### Data files

| File | Contents |
| --- | --- |
| `data/aging-atlas-participants.csv` | One row per participant (age band, gender, background, household, interview format, ULS-8 item scores and totals, and any cleaning notes) |
| `data/aging-atlas-uls8-items.csv` | One row per survey item per participant |
| `data/aging-atlas-transcripts.txt` | All 30 interview transcripts |
| `data/explorer.json` | Data used by the interactive explorer |

## The interviews

Everyone was asked the same four questions in the same order:

1. To start, can you tell me a bit about where you grew up and what your life was like back then?
2. What does a regular day look like for you now? What are the things you do for yourself?
3. Has there been a time when something got harder to do on your own? What happened?
4. If the people who design things or make decisions for older adults could hear one thing from you, what would you want them to know?

## Privacy

The data follows the UK Data Service's guidance for interview data: change anything that could identify someone and leave the rest as it was said. People are listed by number (P01 to P30). Names in the transcripts are replaced with tags like `[husband]` or `[hometown]`. Ages are shown in 5-year bands, and time in the US as under 30 years or 30 or more. Exact ages, exact interview dates, health conditions, past jobs and interviewer notes are redacted.


## Viewing the site

Website link: ___

- **Locally:** from this folder run `python3 -m http.server` and open http://localhost:8000.

## Reference

Hays, R. D., & DiMatteo, M. R. (1987). A short-form measure of loneliness. *Journal of Personality Assessment, 51*(1), 69–81.

## License

The Aging Atlas, including its interview transcripts, survey data and site content, is licensed under the [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). You may share and adapt it for any purpose, as long as you give appropriate credit.

Suggested credit: *Parikh, V. (2026). The Aging Atlas: life-story interviews and loneliness survey data from 30 older adults.*
