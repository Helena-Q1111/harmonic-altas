The content below is an example project proposal / requirements document. Replace the text below the lines marked "__TODO__" with details specific to your project. Remove the "TODO" lines.


# Harmonic Atlas

## Overview

Harmonic Atlas is a web-based, participatory sound map that turns global connection into collective music.
Each person who logs in contributes a single tone generated from their real-world environment, where their geographic location, weather, and time of day. These tones blend into an evolving planetary chord: a quiet, shifting harmony shaped by everyone currently online.

Each light represents a person somewhere on Earth. The closer two users are geographically, the louder they sound to one another; distant notes fade gently, forming the texture of a living, breathing world of sound.


## Data Model

The application stores Users, SoundProfiles, and a GlobalSoundArchive.

Each User represents one participant in the harmony.

Each SoundProfile stores an individual’s generated tone and environmental data from a single login session.

The GlobalSoundArchive collects recent SoundProfiles to capture the current “chord” of the world, and will later preserve historical states of harmony.

Relationships

* User → has many → SoundProfiles

* SoundProfile → belongs to → User

* GlobalSoundArchive → references many → SoundProfiles

Example Documents

User Document:

```javascript
{
  username: "lumenatlas",
  email: "lumen@atlas.com",
  password: // bcrypt hash,
  location: { lat: 48.8566, lon: 2.3522 },
  createdAt: ISODate("2025-10-28T14:00:00Z")
}
```

SoundProfile document:

```javascript
{
  user: // a reference to a User object
  name: "Breakfast foods",
  items: [
    { name: "pancakes", quantity: "9876", checked: false},
    { name: "ramen", quantity: "2", checked: true},
  ],
  createdAt: // timestamp
}
```

GlobalSoundArchive document:

```javascript
{
  timestamp: ISODate("2025-10-28T14:00:00Z"),
  usersActive: 19,
  soundProfiles: [ObjectId("..."), ObjectId("...")],
  meanPitch: 329.63
}
```


## [Link to Commented First Draft Schema](src/db.mjs) 


## Wireframes

(__TODO__: wireframes for all of the pages on your site; they can be as simple as photos of drawings or you can use a tool like Balsamiq, Omnigraffle, etc.)

/login and /register - login with an account or register and login with a new account

![login/register](documentation/login_register.png)

/ - assigning a frequency to this login and showing current time and location

![homepage](documentation/home.png)

/map - showing the map with all current users, and playing the harmony sound

![map](documentation/map.png)

/archive - showing the harmony and position history of the past day of all users, dragged with a bar 

![archive](documentation/archive.png)

## Site map

![sitemap](documentation/sitemap.png)

## User Stories or Use Cases

1. As a new visitor, I can register an account.
2. As a user, I can log in and share my location.
3. As a user, I automatically receive a unique tone based on my position and environment.
4. As a user, I can see other users on the map and hear their tones, with louder sounds for closer users.
5. As a user, I can see a constantly changing planetary harmony formed by everyone online.
6. As a user, I will later be able to explore archived “moments” of the world’s harmony.

## Research Topics


* (~4 points) client side Javascript library - Interactive map and sound visualization

  * Using Leaflet.js to visualize real-time user positions and glowing point markers.

  * Integrating Tone.js for dynamic audio generation, pitch mapping, and spatial mixing.

* (~2 points) external API - Environmental data to sound mapping

  * Integrating OpenWeather API to influence tone timbre, reverb, and panning based on weather and temperature.

* (~3? points) socket.io
  * used socket.io to broadcast a real-time status of users, including their frequencies and their position on the map.

* (2 points) CSS framework - tailwind.css
  * used tailwind.css to stylize css with a more minimalistic and artistic expression.



11 points total out of 10 required points


## [Link to Initial Main Project File](src/app.mjs) 


## Annotations / References Used

(__TODO__: list any tutorials/references/etc. that you've based your code off of)

1. [leaflet.js](https://leafletjs.com/)
 – interactive map rendering.

2. [tone.js](https://tonejs.github.io/docs/15.1.22/index.html)
 – web-audio synthesis engine.

3. [OpenWeatherAPI](https://openweathermap.org/api)
 – environmental data for sound mapping.

4. [TailWind CSS](https://tailwindcss.com/)
 – responsive design system.

5. [socket.io](https://socket.io/docs/v4/tutorial/introduction)
 – for real-time user updates and sound blending

