# KILO --- Final Delivery + Handoff
KILO is the final release and professional handoff, not another redundant presentation.

## Final pathway
DEV tested → reviewed → team release decision → MAIN → GitHub Actions → GCP production → verify → tag/release

Create a final GitHub Release/tag such as:

v1.0-capstone

That marks what was submitted even if development continues later.

## KILO artifact
Create docs/kilo.md or Wiki equivalent with links to:

production app | final release | capabilities | important decisions | what changed after JULIETT | known issues | next steps | individual reports

Be honest about unfinished work. A clearly diagnosed limitation is better than hidden broken behavior.

## Handoff test
Could next semester's CIS 486 student take over this project?

Document enough to explain:

what it does | users | architecture | major dependencies | required env variables (NO VALUES) | local setup | database/data | deployment | integrations | known limitations | next moves

## Ownership + lifecycle
Record who owns important resources after the course and whether each will be kept, transferred, or deleted.

repo | domain/subdomain | GCP | MongoDB | Render | API keys | demo accounts

Course-hosted subdomains may remain available for roughly one year and may be retired around the next cohort's INDIA--KILO cycle. If you want a permanent public deployment, migrate it to infrastructure/domain you control.

## Final cleanup
final backup/export if useful | release/tag | demo video/screenshots | remove unused collaborators | rotate/revoke secrets | delete unneeded DEV resources | disable unsafe demo accounts
