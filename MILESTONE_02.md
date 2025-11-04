Milestone 02
===

Repository Link
---
https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-Helena-Q1111

Special Instructions for Using Form (or Login details if auth is part of your project)
---
The app requires user registration and login before accessing the map.
Use any username of length > 2 and password of length > 8 to create an account.
After logging in, you’ll be redirected to the Global Sound Map, which sonifies your current location.

URL for form 
---
(TODO: add link to a functioning form; this will likely be `your-repo-name.onrender.com`)

URL for form result
---
/register → registers new user, redirects to homepage

/login → logs in existing user

/map → visualizes real-time user location on Leaflet map

/api/sound-profile → returns JSON with sound frequency, timbre, and environmental data derived from WeatherAPI

URL to github that shows line of code where research topic(s) are used / implemented
--- 
![Tailwind CSS -](./src/views/layout.hbs)

![Leaflet.js interactive map —](./src/routes/map.mjs)

![Tone.js audio generation —](./src/routes/sound.mjs)

![WeatherAPI integration —](./src/api/weather.mjs)

References 
---
Leaflet docs – https://leafletjs.com/examples/quick-start/

Tone.js docs – https://tonejs.github.io/

WeatherAPI docs – https://www.weatherapi.com/docs/

Tailwind CSS docs – https://tailwindcss.com/docs/installation

Express session examples – from MDN and official Express documentation