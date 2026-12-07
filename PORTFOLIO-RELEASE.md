# Portfolio: Release and measurement

## GitHub Pages and search
- Keep the existing GitHub Pages URLs canonical. The sitemap lists the homepage and all eleven case/study pages. The 3doffice.at hosts are redirect sources, not duplicate pages.
- After publishing, submit the sitemap in an already verified Search Console property, if available. Check representative pages with URL Inspection. Metadata and internal links improve clarity and discoverability, not ranking guarantees.
- Google references: https://developers.google.com/search/docs/appearance/title-link and https://developers.google.com/search/docs/crawling-indexing/links-crawlable

## Cloudflare
1. The non-proxied goodguy1963.github.io manual-install property already exists in Cloudflare Web Analytics; it has not been installed on the live site. Do not copy a token from the redirect zone. Confirm the Web Analytics configuration covers intended visitor regions before enabling it.
2. In GitHub Actions' github-pages environment, set CLOUDFLARE_WEB_ANALYTICS_TOKEN to the Web Analytics browser token. This is the public site beacon token, not an API key. The build remains free of any tracker when the variable is blank. On deploy only allowlisted sitemap HTML pages are instrumented. No local project search term, custom click events or UTM parameters are collected by this code.
3. Smoke-test one home load and multiple real case loads. Verify one beacon per page, confirm the expected host and distinct paths show up in the Cloudflare dashboard, and distinguish page views from visits. Replicate stays an inline mention.
4. Separately, after domain approval, follow the staged 3doffice.at nameserver migration. Keep existing mail DNS, including iCloud MX, SPF and DKIM; preserve registrant/registrar. Confirm valid TLS on apex and www before activating the prepared 302 to the existing GitHub 3DOffice case. Verify redirects and iCloud Mail, retain the old setup for rollback, then consider 301 and Shopify cancellation. Edge request counts may include bots and are not unique visitors.
5. Cloudflare docs: https://developers.cloudflare.com/web-analytics/get-started/ and https://developers.cloudflare.com/web-analytics/data-metrics/dimensions/

No Cloudflare traffic or DNS changes are made by this source branch.
