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

## Gifts (answering a wish)
Each wish has `p`, a private id of the player's device, and `n` like "Bun 42". To give a gift, in the console Data tab add under `hub` > `gifts` > `<p of the wish>` a new child (any name, e.g. `g1`) with:
`h` (number of hearts, optional), `k` (Blip name like `Sparkling Bun`, optional), `m` (short message the player sees, optional).
The player gets it the next time they open the game or the well, once. Rules to add inside `"hub"`, and add `"p"` to the wishes fields:
```json
"gifts": { "$pid": { ".read": true, ".write": false } }
```
and in `wishes`: `"p": { ".validate": "newData.isString() && newData.val().length <= 20" },`

Gift field `l` = a LETTER (up to 700 characters) shown in a paper pop-up; players can reread letters with "💌 My letters" in the well. A gift can be just a letter.
