Milestone 04 - Final Project Documentation
===

NetID
---
yq2435

Name
---
Yunchu Qin

Repository Link
---
(https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-Helena-Q1111)

URL for deployed site 
---
(https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-Helena-Q1111)

URL for form 1 (from previous milestone) 
---
(https://final-project-helena-q1111.onrender.com/)

Special Instructions for Form 1
---
Try register your own account or by entering test as username and 123456 as password.

URL for form 2 (for current milestone)
---
(https://final-project-helena-q1111.onrender.com/)

Special Instructions for Form 2
---
requires registering and signing in before gaining access to rest of the forms
please go to /archive from /map, as described in README.md

URL for form 3 (from previous milestone) 
---
(https://final-project-helena-q1111.onrender.com/)

Special Instructions for Form 3
---
requires registering and signing in before gaining access to rest of the forms
please go to /map from main page, as described in README.md

First link to github line number(s) for constructor, HOF, etc.
---
[ESClass](./src/api/sound.mjs)

Second link to github line number(s) for constructor, HOF, etc.
---
[HOF](./src/app.mjs#L288)

Short description for links above
---
SoundProfileBuilder constructor (first link) — defines an ES6 class responsible for converting weather and location data into a complete sound profile used by the audio engine. All helper functions are organized as class methods, and build() returns the final sound configuration object.

Higher-order function usage (second link) — this line demonstrates a custom higher-order function used to process active user data and transform it before sending updates. The function takes a callback and applies it to each user entry, producing a new structured result.

Link to github line number(s) for schemas (db.js or models folder)
---
[schema1](./src/db.mjs#L8)
[schema2](./src/db.mjs#L13)

Description of research topics above with points
---
~4 points — Leaflet.js + Tone.js integration
Implemented an interactive real-time world map using Leaflet.js and created dynamic audio synthesis with Tone.js, including pitch, timbre, filter, and spatialization based on user location and weather.

2 points — External API (OpenWeather API)
Translated real-world weather conditions (temperature, humidity, weather code, time of day) into sound parameters such as oscillator type, reverb level, frequency filters, and panning.

3 points — socket.io real-time system
Implemented bi-directional live updates so that all users see and hear each other. The server broadcasts a shared global harmony state while each client spatializes remote users.

2 points — CSS framework (Tailwind.css)
Used Tailwind to style the UI with a minimal, atmospheric aesthetic consistent with the “planetary harmony” concept.

Links to github line number(s) for research topics described above (one link per line)
---

Initialization of map + audio logic
[Tone.js sound engine](./src/api/sound.mjs)
[Leaflet map engine](./src/views/map.hbs#L37)

Fetching weather & generating sound profile
[OpenWeather API usage](./src/api/weather.mjs)

Join-harmony event, update-harmony broadcasting
[socket.io real-time updates](./src/app.mjs#L265)

Primary style definitions
[Tailwind.css formatting](./src/views/layout.hbs)

Optional project notes 
--- 
Users must enable location sharing for the system to assign a unique tone.
Best experienced with headphones, as spatial panning is an important part of the project.

Attributions
---
Leaflet.js usage based on official documentation  
https://leafletjs.com/

Tone.js oscillator/envelope parameters referenced from official docs  
https://tonejs.github.io/

WeatherAPI endpoint and JSON schema referenced from WeatherAPI API Explorer  
https://www.weatherapi.com/

(For general platform behavior and API usage, standard MDN docs were referenced.)
https://developer.mozilla.org/
