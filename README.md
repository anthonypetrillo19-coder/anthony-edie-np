# Anthony Edie, PMHNP-BC — Secondary website redirect

This repository is intentionally a dependency-free redirect deployment, not a second practice website.

- Canonical website: https://anthony-edie-np.netlify.app/
- Patient appointments: https://growtherapy.com/invite/dpu04bgvrn2s
- Nonclinical professional inquiries: https://anthony-edie-np.netlify.app/contact

Previous Netlify demo application files are retained in Git history, but are no longer part of the current deployment. There are no functions, client-side scripts, form submissions, analytics, or blob storage in the current redirect site.

## Deployment

Connect this repository on branch `main` to the secondary Netlify project only. Its desired project address is https://anthony-edie.netlify.app/ (subject to availability and Netlify configuration). Do not change the primary site's repository or deployment settings.

Netlify should use the checked-in `netlify.toml`: publish directory `redirect-site`, with a simple file-presence build command. No dependency installation or framework setup is required. `redirect-site/_redirects` sends known equivalent paths to the canonical site and redirects the root and remaining paths to its homepage; rules are permanent and forced. The HTML page is a fallback for hosts without Netlify redirect support.

## Verify after deployment

- Visit the secondary homepage and confirm a permanent 301 to the canonical homepage.
- Visit `/contact`, both service routes, and `/sitemap.xml` on the secondary host; confirm the intended destinations.
- Confirm an old demo path such as `/blobs` reaches the canonical homepage.
- Check the Grow appointment link and separate professional-inquiry pathway on the primary site without submitting personal or health information.
- Review any prior Netlify form configuration in the secondary project's dashboard; this repository no longer declares or submits a form.

Do not add intake forms, patient details, or tracking scripts to this redirect site.
