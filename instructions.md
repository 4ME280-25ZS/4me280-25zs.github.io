# Instructions for GitHub Copilot

## Goal

Create and maintain a public website for the GitHub organization `4me280-25zs`
that automatically lists all student projects and their websites.

The site must be published via GitHub Pages and updated automatically using
GitHub Actions.

---

## Functional requirements

1. Fetch all public repositories of the organization `4me280-25zs`
2. Exclude repositories:
   - this website repository itself
   - archived repositories
   - repositories without a README
3. For each project, extract:
   - repository name
   - description
   - homepage URL (GitHub Pages or external)
   - link to the repository
4. Generate a static `index.html` file with:
   - project title
   - short description
   - link to project website (if available)
   - link to GitHub repository

---

## Technical constraints

- Use Node.js and the GitHub REST API
- Do not require authentication for local development
- For GitHub Actions, use `GITHUB_TOKEN`
- Output files must be written to the `/dist` directory
- The site must work without JavaScript on the client (pure HTML + CSS)

---

## GitHub Actions behavior

- Run on:
  - `workflow_dispatch`
  - once per day (cron)
- Steps:
  1. Install dependencies
  2. Run project generation script
  3. Commit changes if output differs
  4. Deploy `/dist` to GitHub Pages

---

## Code style & quality

- Prefer readability over cleverness
- Use modern JavaScript (ES2022)
- Add clear comments explaining each step
- Fail gracefully if GitHub API limits are reached

---

## UX & content guidelines

- Clean, academic layout
- Clear separation between projects
- Czech language preferred for visible text
- English allowed in code and comments

---

## Expected output

- `/dist/index.html` containing an up-to-date list of all student projects
- Fully automated publishing pipeline
- No manual editing required after setup
