# Smash

A social platform with all the core features of Facebook — feed, friends, messaging, notifications — plus a private matching layer inspired by Tinder.

## The Concept

On Smash, you can add friends, post to your feed, message anyone you're connected with, and browse profiles — just like Facebook. But there's one extra layer: **Smash Match**.

If you're interested in someone, you can privately "smash" their profile. They'll never know unless they smash you back. No cold DMs, no rejection, no awkwardness. If it's mutual, you both get notified and a new door opens.

**What Smash is NOT:**
- No Pages
- No Groups
- No public interest signals — matching is completely private

## Features

- **Feed** — Post text, images, and videos; interact via likes, comments, and shares
- **Friends** — Find and add friends, manage friend requests (like Facebook)
- **Discover** — Browse profiles and privately smash or pass
- **Inbox** — Message any friend or matched connection
- **Notifications** — Likes, comments, friend requests, and mutual matches
- **Profile** — Personal profile with privacy controls

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- **Backend:** Django 6, Django REST Framework, SimpleJWT
- **Database:** SQLite (dev), PostgreSQL (prod)
- **Real-time:** Django Channels (WebSockets for messaging)

## Getting Started

### Frontend
```bash
cd web
npm install
npm run dev
```

### Backend
```bash
# From project root
py -m venv venv
.\venv\Scripts\activate   # Windows
pip install -r server/requirements.txt

cd server
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API runs on `http://localhost:8000`, frontend on `http://localhost:5173`.

## Project Structure

```
Smash/
├── web/                   # React frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── pages/
│   │   │   └── ui/
│   │   ├── lib/
│   │   ├── styles/
│   │   └── types/
│   └── ...
├── server/                # Django backend
│   ├── config/            # Django project settings
│   ├── users/             # Auth, profiles
│   ├── posts/             # Feed, comments, likes, shares
│   ├── friends/           # Friend requests, friendships
│   ├── matching/          # Smash/pass, mutual match detection
│   ├── messaging/         # Conversations, messages
│   └── notifications/     # Activity notifications
├── venv/                  # Python virtual environment (gitignored)
├── .env                   # Environment variables (gitignored)
└── .gitignore
```
