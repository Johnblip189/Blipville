# Wishing well: Firebase rules (one-time step for the owner)

The well in Frontiers sends typed wishes to the database path `hub/wishes`. The database rules live in the Firebase console, not in this repo,
so until this rule is published the game just says "The well is quiet right now" and keeps the wish to resend later.

Firebase console > Realtime Database > **Rules**. Inside the existing `"hub": { ... }` block, next to `"rooms"`, add:

```json
"wishes": {
  ".read": false,
  "$id": {
    ".write": "!data.exists()",
    ".validate": "newData.hasChildren(['n','m','t']) && newData.child('n').isString() && newData.child('n').val().length <= 12 && newData.child('m').isString() && newData.child('m').val().length >= 3 && newData.child('m').val().length <= 120 && newData.child('t').isNumber()",
    "$other": { ".validate": false }
  }
}
```

- Nobody can READ wishes from the game (`.read: false`); you read them in the console: Realtime Database > **Data** > `hub` > `wishes`.
- Anyone can add a wish (name up to 12 characters, text 3 to 120 characters) but cannot change or delete one.
- Each player can send one typed wish a day (the game enforces that on their device).
