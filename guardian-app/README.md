# 🛡 GUARDIAN — Angular Emergency Alert App

A production-grade Angular 17 abduction emergency app with a circular SOS button, emergency contact list, alert history, and GPS sharing.

---

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm start
# → http://localhost:4200
```

---

## 🏗 Project Structure

```
src/
├── app/
│   ├── components/
│   │   ├── sos-button/          ← Hold-to-activate SOS circle button
│   │   ├── contact-list/        ← Add/edit/remove emergency contacts
│   │   └── alert-overlay/       ← Full-screen confirmation with 911 call
│   ├── services/
│   │   └── emergency.service.ts ← Alert logic + localStorage persistence
│   ├── models/
│   │   └── contact.model.ts     ← TypeScript interfaces
│   ├── app.component.*          ← Root layout, tabs, status banner
│   └── (standalone, no NgModule needed)
├── styles.scss                  ← Global design tokens
└── index.html
```

---

## 🔴 SOS Button

- Hold for **1.8 seconds** to activate (prevents accidental triggers)
- Visual progress ring fills as you hold
- Releases immediately cancel the alert
- GPS coordinates captured and included when permission is granted

---

## 📋 Emergency Contacts

- Add name, phone number, and relationship
- Priority ranking (Primary → Secondary → #3...)
- Tap the 📞 icon to immediately call any contact
- Edit or remove contacts at any time
- Stored securely in browser **localStorage**

---

## 📡 Adding Real SMS Notifications (Twilio)

### 1. Create a backend endpoint (Node.js / Express / Vercel)

```js
// api/alert.js
const twilio = require('twilio');
const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

export default async function handler(req, res) {
  const { contacts, latitude, longitude } = req.body;
  const locationText = latitude
    ? `\nLocation: https://maps.google.com/?q=${latitude},${longitude}`
    : '';

  await Promise.all(contacts.map(c =>
    client.messages.create({
      to: c.phone,
      from: process.env.TWILIO_FROM,
      body: `🚨 EMERGENCY ALERT!\n${c.name || 'Someone'} may be in danger.${locationText}`,
    })
  ));

  res.json({ success: true });
}
```

### 2. Call the endpoint from `emergency.service.ts`

In `triggerAlert()`, uncomment and update:
```ts
await fetch('https://your-api.com/api/alert', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ contacts, latitude: event.latitude, longitude: event.longitude }),
});
```

---

## 🌍 Build for Production

```bash
npm run build
# Output: dist/guardian-app/browser/
```

Deploy the `dist/guardian-app/browser/` folder to:
- **Vercel** (drag & drop or `vercel deploy`)
- **Netlify** (drag & drop)
- **Firebase Hosting** (`firebase deploy`)
- **GitHub Pages** (set base href to repo name)

---

## 🛠 Tech Stack

- **Angular 17** — Standalone components, Signals, OnPush change detection
- **SCSS** — CSS custom properties, military-tactical dark theme
- **Geolocation API** — GPS capture on alert
- **localStorage** — Persistent contact & alert history storage
- **No external UI libraries** — 100% custom components

---

## 🔧 Customization

| Setting | Location |
|---|---|
| Hold duration | `sos-button.component.ts` → `HOLD_MS = 1800` |
| Alert history limit | `emergency.service.ts` → `.slice(0, 20)` |
| Notification backend | `emergency.service.ts` → `triggerAlert()` |
| Colors/fonts | `src/styles.scss` → `:root` variables |
