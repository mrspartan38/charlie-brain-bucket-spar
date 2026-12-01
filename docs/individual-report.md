# Individual Experience Report 

## Evidence of Contributions

Issue Example [Here](https://github.com/mrspartan38/charlie-brain-bucket-spar/issues/38) I did do them all though

PRs | [ditto](https://github.com/mrspartan38/charlie-brain-bucket-spar/pull/91)

reviews | [link](https://github.com/mrspartan38/charlie-brain-bucket-spar/issues/96)

commits | [link](https://github.com/mrspartan38/charlie-brain-bucket-spar/actions/runs/46678442173)

capability artifacts | not sure what you mean, so I'm linking the [yml](https://github.com/mrspartan38/charlie-brain-bucket-spar/actions/runs/46678442173)

demo evidence | [this?](https://github.com/mrspartan38/charlie-brain-bucket-spar/blob/main/docs/juliette.md) not sure what to say here, I did the demo myself

## AI

- AI helped with a few things that I was confused about. The first part was creating a user system that used hashed passwords, which is why bjcryptjs is a hard dependency. I also used to to automate the anki txt file import file, because doing it by hand would have taken me days by hand. Another part was getting the flashcard system right and making a comprehensive checklist before I submitted Kilo. 
- It did it's job mostly well, but the biggest hiccups were when I was converting the txt files to jsons. The results were imperfect, so I had it also write a corrections file after I had went in and manually edit the vocab jsons.
- I still needed to understand how the jsons are formatted, because they're required for seeding Mongo, and if they're incorrect, then students would notice the glaring errors. It's also best that I edited the jsons directly, because doing so within the bounds of the app wouldn't have been permenant. What I mean by that is everytime I made a big change to the app, or in testing, I went ahead and reseeded via the jsons. Well the jsons only seed with what's written on it, and when you seed it wipes the Mongo. Therefore, editing the jsons manually saved a bit of time.

- # Resume/interview shenanigans

- Resume bullet: Una is a helpful, targeted learning app for German students, inspired by my love of the language.
- 30-second explanation: Una is a language learning app designed to help German students memorize vocabulary and relearn concepts from our textbooks. The app includes an account system with hashed passwords as well as an admin role. Users have the ability to save words and concepts, and can review them in their saved tabs. Users can also memorize Vocab via a flashcard minigame. There is also a dictionary with savable words. Power users can create, edit, and delete vocab and grammar from a special menu.
- My role - Front-end and Back-end guy. I did just about everything except with what I outlined with AI from a little bit ago. 
