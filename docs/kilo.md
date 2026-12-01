# KILO --- Final Delivery + Handoff
KILO is the final release and professional handoff, not another redundant presentation.

## Final pathway
Testing Procedure: [#96](https://github.com/mrspartan38/charlie-brain-bucket-spar/issues/96) 

# KILO setup

Production: [Here](https://evan.barrycumbie.com)
Release Candidate [Link](https://github.com/mrspartan38/charlie-brain-bucket-spar/releases/tag/v1.0-capstone)

## Capabilties:
- Vocab List with all vocabulary from 100-200 level textbooks
- Ability to save vocabulary and grammar concepts to review
- Flashcard system for studying
- Dictionary system to look up words
- admin/poweruser system that can use CRUD controls to add, edit, and delete vocab/grammar
- Included in File: .js file that can convert Anki .txt files to .json

## Important Decisions

One important decision was whether or not I should include a German dictionary API, to which I had discussed in a meeting. Unfortunately, the one I found was not up to task, and so I deferred to implementing it at a later point, focusing on other important features that I had time to implement. 

## What changed after JULIETT? 

## Known issues

## Next Steps

## Individual Report

TBD

# Handoff test
Could next semester's CIS 486 student take over this project?

Document enough to explain:

## what it does | 
## users | 
Nominal users would be prospective German students in the Department of Foreign Languages here at UNA.
## architecture | 
CRUD Architecture via two methods:
1. A base user can
- save vocabulary and grammar concepts they want to learn.
- They can review vocab in a flashcard minigame system.
- They can remove words that they've succesfully learned from their saved words list
2. A power user can
- Create new words/concepts to expand accesible knowledge to students
- Can view and edit pre existing entries
- Can delete entries that are no longer desired
## major dependencies | 
| Column 1 | Column 2 |
| --- | --- |
|Node.js | Enables server side dev with Javascript and with developing RESTful APIs |
|MongoDB | For handling database storage |
| Express | handles API routing |
|dotenv | handles .env files| 
| GCP | External hosting service for VM and firewall |
|PM2 | ensures constant app runtime on VM |
|nginx & Certbot | handles domain proxy and http |
|bcryptjs | Password hashing tool |

## required env variables (NO VALUES) | 
- MONGO_URI - to connect to mongodb
- SESSION_SECRET - to facilitate connection of unique user sessions
## local setup | 
- 
## database/data | 
## deployment | 
## integrations | 
## known limitations | 
- dictionary database is limited to the words imported from Anki
## next moves

# Ownership + lifecycle
Nominally all owned by Evan Sager.

| Column 1 | Column 2 |
| --- | --- |
|Repo | kept |
| Domain | TBD, Nominally kept until migrated |
| GCP | Kept, independently renewed |
| MongoDB | kept |
| Render| kept|
| API keys | kept |
|demo accounts | kept |


# Final cleanup

## Demo Screenshots:




Release: v1.0-capstone
