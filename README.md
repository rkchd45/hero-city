# Hero City

A small learning game for young children: counting to 50, English letters and first words, all Hindi letters, brain games, a rangoli maker, spoken English, good manners, and Mithu the parrot, who answers 30 questions as small picture stories in Hindi and English.

- Open the page on a phone or iPad and choose **Add to Home Screen**. It then opens full screen and works without internet after the first visit.
- No ads and no login. Progress and names stay on the device.
- Learn mode: a 5 second thinking gap before each answer, no hints, and a speaking check. A grown-up can change all of it, mute the sound, pick a theme, or switch to Free play, behind the lock.
- **Two versions in one place.** The new game and the one before it are both here. Papa's corner has one button to go back to the old game, and one to return. Progress is kept in both.
- The speaking check uses the voice typing built into the phone, so for those few seconds the sound can go to Google (Android) or Apple (iPhone, iPad). The game keeps only the words and a score, on the device. Where a phone cannot listen, the child taps a thumb instead.
- Plain HTML, CSS and JavaScript. No build step and nothing to install.

| File | What is in it |
|---|---|
| `index.html` | opens the new game or the old one |
| `n-…` files | the new game |
| `n-data.js`, `n-hindi.js`, `n-brain.js` | words and lessons, Hindi letters, brain games |
| `n-themes.js`, `n-pics3.js`, `n-letters3.js` | themes, pictures, the shapes of the Hindi letters |
| `n-core.js`, `n-speak.js` | saving, voice, sounds, thinking time; listening to his words |
| `n-voice.js` and `n-v*.mp3` | the recorded voice: where each line sits, and the sound |
| `art.js`, `pictures.js`, `heroes.js`, `mithu.js` | pictures, the six heroes and Mithu's stories, used by both games |
| all other files | the old game, unchanged |

## Voices and letter shapes

- English lines: the SPICOR voice from the Indian Institute of Science, Bangalore ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).
- Hindi lines: the Priyamvada voice ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)). Free for non-commercial use, so the recordings may not be sold.
- Both were spoken with [Piper](https://github.com/OHF-Voice/piper1-gpl) and changed only in speed and loudness.
- Hindi letter shapes: [Poppins](https://github.com/itfoundry/Poppins) by Indian Type Foundry (SIL Open Font License 1.1).
