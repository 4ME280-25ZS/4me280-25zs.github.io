import fs from 'fs/promises';
import { Octokit } from '@octokit/rest';

// Script to generate a static /dist/index.html listing public org repos.
// Follows instructions in `instructions.md`.

const ORG = '4me280-25zs';
const SELF_REPO = '4me280-25zs.github.io';
const DIST = 'dist';

async function repoHasReadme(octokit, owner, repo) {
  try {
    await octokit.rest.repos.getContent({ owner, repo, path: 'README.md' });
    return true;
  } catch (err) {
    if (err.status === 404) return false;
    // On rate limit or other errors, rethrow to allow graceful handling upstream
    throw err;
  }
}

function projectHomepage(repo) {
  if (repo.homepage && repo.homepage.trim()) return repo.homepage.trim();
  if (repo.has_pages) return `https://${ORG}.github.io/${repo.name}/`;
  return null;
}

function escapeHtml(s) {
  return (s || '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

async function main() {
  const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN || undefined });

  // Fetch all public org repos (paginated)
  const repos = await octokit.paginate(octokit.rest.repos.listForOrg, {
    org: ORG,
    type: 'public',
    per_page: 100,
  });

  const projects = [];

  for (const r of repos) {
    if (r.name === SELF_REPO) continue;
    if (r.archived) continue;

    let hasReadme = false;
    try {
      hasReadme = await repoHasReadme(octokit, ORG, r.name);
    } catch (err) {
      console.error(`Error checking README for ${r.name}:`, err.message || err);
      // If rate limit or other transient error, fail gracefully
      console.error('Aborting due to API error. Try again later or provide GITHUB_TOKEN.');
      process.exit(2);
    }
    if (!hasReadme) continue;

    projects.push({
      name: r.name,
      description: r.description || '',
      homepage: projectHomepage(r),
      html_url: r.html_url,
    });
  }

  // Simple HTML generation (no client JS)
  await fs.mkdir(DIST, { recursive: true });

  const html = `<!doctype html>
<html lang="cs">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Seznam studentských projektů — ${escapeHtml(ORG)}</title>
  <style>
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,"Helvetica Neue",Arial;margin:24px;background:#fafafa;color:#111}
    .container{max-width:980px;margin:0 auto}
    header{margin-bottom:20px}
    h1{font-size:1.6rem;margin:0 0 4px}
    p.lead{margin:0 0 18px;color:#333}
    .project{background:#fff;border:1px solid #e5e7eb;padding:16px;border-radius:8px;margin-bottom:12px}
    .proj-title{font-weight:600;margin:0 0 6px}
    .proj-links a{margin-right:12px;color:#0366d6;text-decoration:none}
    .meta{color:#6b7280;font-size:0.9rem}
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Seznam studentských projektů</h1>
      <p class="lead">Automaticky generovaný přehled veřejných repozitářů organizace ${escapeHtml(ORG)}.</p>
    </header>
    <main>
      ${projects.length === 0 ? '<p>Žádné projekty k zobrazení.</p>' : projects.map(p => `
      <article class="project">
        <div class="proj-title">${escapeHtml(p.name)}</div>
        <div class="meta">${escapeHtml(p.description)}</div>
        <div class="proj-links">
          ${p.homepage ? `<a href="${escapeHtml(p.homepage)}">Stránka projektu</a>` : ''}
          <a href="${escapeHtml(p.html_url)}">GitHub repozitář</a>
        </div>
      </article>
      `).join('')}
    </main>
    <footer style="margin-top:24px;color:#6b7280;font-size:0.9rem">Generováno automaticky. Žádná klientská JavaScript.</footer>
  </div>
</body>
</html>`;

  await fs.writeFile(`${DIST}/index.html`, html, 'utf8');
  console.log(`Wrote ${projects.length} projects to ${DIST}/index.html`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
