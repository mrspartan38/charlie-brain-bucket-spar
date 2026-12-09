# Individual Experience Report 

## Contribution

I (Evan Sager), am the sole contributer to this repo. 

## Learning

 - AI helped with a few things that I was confused about. The first part was creating a user system that used hashed passwords, which is why bjcryptjs is a hard dependency. I also used to to automate the anki txt file import file, because doing it by hand would have taken me days by hand. Another part was getting the flashcard system right and making a comprehensive checklist before I submitted Kilo.
 - Altogether, I definitely learned a lot about putting together an app via a unified tech stack. I did have some minor issues getting my app running (I had to reconfigure pm2 to run mongo on startup and change the port number in nginx), and I learned a lot from working on the front end too. There were a lot of oppurtunities to implement CRUD features into the app, and hopefully those stood out to you.
## Challenge

- AI did it's job mostly well, but the biggest hiccups were when I was converting the txt files to jsons. The results were imperfect, so I had it also write a corrections file after I had went in and manually edit the vocab jsons.
- I still needed to understand how the jsons are formatted, because they're required for seeding Mongo, and if they're incorrect, then students would notice the glaring errors. It's also best that I edited the jsons directly, because doing so within the bounds of the app wouldn't have been permenant. What I mean by that is everytime I made a big change to the app, or in testing, I went ahead and reseeded via the jsons. Well the jsons only seed with what's written on it, and when you seed it wipes the Mongo. Therefore, editing the jsons manually saved a bit of time.

## Decision

- An important decision I had to make during the final phase for KILO was whether or not I could use a German Language API as a part of the dictionary section. Well, I did look into it and decided not to use it because the only one I found that was up to par was too time consuming to be able to implement in time. Naturally, that is a feature I would like to implement at some point, after the fact. 

##  Reflection

- I feel that I mostly accomplished what I wanted, but I felt I could have done better in regards to both the dictionary and the grammar review sections, I liked their conciseness, but I could have done a lot more to fill out the pages. The problem is that I can't automate it myself like with vocab, I have to read the textbooks and insert concepts that we discuss, which is obviously time consuming. Another point is the dictionary. While having a dictionary is useful, I should have added a way to add words directly to the dictionary, and not having words linked to the text books by chapter. 

## Evidence of Contributions

Issue Example [Here](https://github.com/mrspartan38/charlie-brain-bucket-spar/issues/38) I did do them all though

PRs | [ditto](https://github.com/mrspartan38/charlie-brain-bucket-spar/pull/91)

reviews | [link](https://github.com/mrspartan38/charlie-brain-bucket-spar/issues/96)

commits | [link](https://github.com/mrspartan38/charlie-brain-bucket-spar/commits/dev)

capability artifacts | not sure what you mean, so I'm linking the [yml](https://github.com/mrspartan38/charlie-brain-bucket-spar/actions/runs/46678442173)

demo evidence | [this?](https://github.com/mrspartan38/charlie-brain-bucket-spar/blob/main/docs/juliette.md) not sure what to say here, I did the demo myself

# Statement on AI

- AI was used to assist with the creation of the user/password system, the anki file importation system, parts of the flashcard system, and with the final checklist at the end. 

# Resume/interview shenanigans

- Resume bullet: Una is a helpful, targeted learning app for German students, inspired by my love of the language.
- 30-second explanation: Una is a language learning app designed to help German students memorize vocabulary and relearn concepts from our textbooks. The app includes an account system with hashed passwords as well as an admin role. Users have the ability to save words and concepts, and can review them in their saved tabs. Users can also memorize Vocab via a flashcard minigame. There is also a dictionary with savable words. Power users can create, edit, and delete vocab and grammar from a special menu.
- My role - Front-end and Back-end guy. I did just about everything except with what I outlined with AI from a little bit ago. 
