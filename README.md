# Anthony Edie, PMHNP-BC

Static informational website for virtual psychiatric care in Pennsylvania.

**Production:** https://anthony-edie-np.netlify.app/
**Patient appointments:** https://growtherapy.com/invite/dpu04bgvrn2s

Professional inquiries are separate from patient care and use the existing HubSpot form. Never enter patient information in that form, this repository, or issue/PR descriptions.

## Development

Run these checks from the repository root:

```sh
python3 scripts/check_site.py
node --check docs/assets/menu.js
node --check docs/assets/contact.js
node scripts/check_interactions.js
python3 -m http.server 8000 --directory docs
```

Open http://localhost:8000/ to preview the site. The professional form loads only after choosing to open it. Do not submit real patient or personal information when testing.

## Hosting

Netlify is the canonical production host. `netlify.toml` sets the static publish directory to `docs` and runs the integrity check before deployment. There is no framework build or production dependency installation. The Next.js runtime is explicitly skipped because this site uses plain HTML, CSS and JavaScript.

GitHub Actions validates changes to main and pull requests. The optional GitHub Pages mirror can be deployed manually from main if Pages is configured for Actions. Only `docs/` is published; imported projects and repository tooling are excluded. The repository import workflow is manual to avoid automated writes and unrelated deployment churn.

After merging a website change, verify homepage, contact, sitemap, robots, privacy and a missing URL in the Netlify deployment. Check Grow booking opens the correct profile; verify the HubSpot form loads and routes nonclinical inquiries using an approved test entry. Run a mobile and desktop accessibility/performance audit. The source checks do not verify external service availability or regulatory compliance.

Ohio availability should only be advertised once the practice's enrollment and scheduling availability are confirmed.
