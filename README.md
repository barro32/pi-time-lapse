# pi-time-lapse

Node and Express app for controlling a Raspberry Pi time-lapse camera workflow.

## Requirements
- Node `10.15.1` (see `.nvmrc`)
- SMTP credentials in `.env`

## Setup
```bash
cp .env-example .env
npm install
node index.js
```

## Files
- `index.js` - app entry point
- `modules/` - supporting modules
