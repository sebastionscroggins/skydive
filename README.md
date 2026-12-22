# Skydive Bank

A pretend banking app for iPhone, built with Expo and React Native. The brand, people, shops and money are all made up. There is no server, and data stays on the device.

## Run it on an iPhone (no Mac needed)

You need a Windows, Linux or Mac computer with [Node.js](https://nodejs.org) 22.13 or later, and the free **Expo Go** app (SDK 58) from the App Store.

```bash
npm install
npx expo start
```

Scan the QR code with the iPhone camera. The phone and computer must be on the same Wi-Fi. If the phone can't connect, try `npx expo start --tunnel`.

To try it in a browser instead, run `npm run web`.

Any 4 digits unlock the app. Face ID needs a standalone or development build; in Expo Go, use the keypad.

## Web page version (iPhone only, no computer)

`npm run build:page` packs the whole app into one file, `dist/page/index.html`, that can be hosted anywhere.

## Where things are

- `src/lib/bank.ts`: money rules, demo data, search and spending totals
- `src/lib/store.tsx`: app state, saved on the device
- `src/lib/theme.ts`: colours
- `src/app/`: one file per screen
- `tests/`: tests for the money rules

## Checks

```bash
npm test
npm run typecheck
```
