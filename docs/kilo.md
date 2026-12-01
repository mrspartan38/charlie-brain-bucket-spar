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
- Mobile Functionality

## Important Decisions

One important decision was whether or not I should include a German dictionary API, to which I had discussed in a meeting. Unfortunately, the one I found was not up to task, and so I deferred to implementing it at a later point, focusing on other important features that I had time to implement. 

## What changed after JULIETT? 
The main changes were the implementation of the flashcards system and a dictionary. The program file to import anki files (`anki-to-seed.mjs`) is more of an aside but still important to mention.

## Known issues
- There are likely some spelling errors in the vocab that haven't been resolved through testing
- The login/create account features are on the same page, which can lead to confusion from the side of the user if not careful.
- There's no way to important non textbook German words and review them.
- No way to grant a user admin access without directly editing MongoDB
  
## Next Steps
- Save words from dicionary
- Filtering saved words
- The ability to add words to the dictionary independent of the textbook words

## Individual Report

Link to Individual Report: [Here:](https://github.com/mrspartan38/charlie-brain-bucket-spar/blob/main/docs/individual-report.md)

# Handoff test
Could next semester's CIS 486 student take over this project?
(Probably?)

## what it does | 
This app provided a way for German students to review vocabulary and grammar concepts, by allowing them to be saved. A user can create an account to save these concepts and words, and reivew them in their saves tab, or (specifically with vocab) review them using a flashcard system.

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
| Dependency | Description |
| --- | --- |
|Node.js | Enables server side dev with Javascript and with developing RESTful APIs |
|NPM | package manager for Node |
|MongoDB | For handling database storage |
| Express | handles API routing |
|dotenv | handles .env files| 
| GCP | External hosting service for VM and firewall |
|PM2 | ensures constant app runtime on VM |
|nginx & Certbot | handles domain proxy and http |
|nodemon | automatically restarts node process after file changes |
|bcryptjs | Password hashing tool |

## required env variables (NO VALUES) | 
- MONGO_URI - to connect to mongodb
- SESSION_SECRET - to facilitate connection of unique user sessions
- 
## local setup | 
- Uses vscode to implement code
- Bash was the primary console used
  
## database/data | 
The database structure used for this app is MongoDB. It is a document based NoSQL database system. Via a URI, a connection can be formed between the app and the database, allowing for the storage of data in an external location. The database was formatted and seeded with .json files, seen in the `\server\seed\` folder.

## deployment | 
1. git pull
2. npm ci
3. pm2 restart app
4. pm2 save
   
## integrations | 
- GCP VM
- PM2 runs node server
- nginx covers the reverse proxy
- Certbot provides the https certificate.

## known limitations | 
- dictionary database is limited to the words imported from Anki
  
## next moves
- implementation of items listed in Next Steps header
- Scaling to 300-400 level courses
- In the medium to long term future, scaling to other languages in the Department of Foreign languages.

# Ownership + lifecycle
Nominally all owned by Evan Sager.

| Item | Decision |
| --- | --- |
|Repo | kept |
| Domain | TBD, Nominally kept until migrated |
| GCP | Kept, independently renewed |
| MongoDB | kept |
| Render| kept|
| API keys | kept |
|demo accounts | kept |


# Final cleanup

## Backups
- found on the local devbox
  
## Demo Screenshots:
- N/A


Release: v1.0-capstone
