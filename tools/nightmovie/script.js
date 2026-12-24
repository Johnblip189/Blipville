// THE NIGHT SHIFT, Part 1: the screenplay. Each scene: set, music mood, cast {who:[x, feetY, size, options]}, then beats in order.
// Beats: ["Who", "line"] speaks · {n: "story text"} · {w: seconds} · {mv: ["Who", x, secs, y?]} · {st: ["Who", options]} · {add: ["Who", x, y, size, options]} · {rm: "Who"} · {fx: "name"} · {s: "sound"}
"use strict";
const card = (day, name) => ({ set: "card", mood: "none", day, name, beats: [{ s: "card" }, { w: 3.2 }] });
const MOVIE = [
// ---------- opening ----------
{ set: "street", mood: "box", night: true, open: true, beats: [{ w: 3 }, { fx: "title" }, { w: 6 }, { fx: "clear" }, { n: "Goldie's Show Diner. Once, the whole town came here every night." }, { n: "Now the sign only half works." }, { w: 1 }] },
{ set: "town", mood: "warm", cast: { Bun: [260, 470, 11, {}], Blip: [640, 470, 11, {}], Slime: [820, 478, 10, {}] }, beats: [
  ["Bun", "Eight hundred hearts. That's what it costs to be sparkly."], ["Blip", "And how many do you have?"], ["Bun", "Seven."], ["Slime", "I had eight. I ate one."],
  ["Blip", "There's a job poster on the well. Night guard. Five nights."], { fx: "poster" }, ["Bun", "“Goldie's. Good pay. Must not scare easily.”"], { fx: "clear" }, ["Blip", "You scream at toast."], ["Bun", "Toast jumps. That's different."], ["Bun", "I'm taking it."], { mv: ["Bun", 1080, 2.4] }, { w: 2.4 }, ["Blip", "…You don't even know what you're guarding."]] },
// ---------- Monday ----------
card("MONDAY", "The Job"),
{ set: "diner", mood: "box", cast: { Bun: [700, 476, 10, { cap: true }] }, beats: [
  { mv: ["Bun", 560, 2] }, { w: 2 }, ["Bun", "Hello? Night guard? That's me!"], { s: "ring" }, { w: 1.6 }, { fx: "phone" },
  ["Manager", "You're the new one. Good."], ["Manager", "Sit in the office. Watch the cameras. Stay off the stage."], ["Bun", "Why can't I go on the stage?"], ["Manager", "Because they have a rule about it. Don't test it."], ["Bun", "They?"],
  ["Manager", "The crew. Four show robos. Older than the fryer."], ["Manager", "One more thing. Goldie's closes Friday."], ["Manager", "At six that morning, a truck takes them for scrap."], ["Bun", "Do they know?"], ["Manager", "No. And you will not tell them."], { s: "click" }, { fx: "clear" }, { w: 1 }, ["Bun", "…Okay. Five nights. Eight hundred hearts. Easy."]] },
{ set: "office", mood: "creep", clock: "11 PM", cast: { Bun: [480, 500, 9, { cap: true }] }, beats: [
  { n: "The first night is quiet for almost an hour." }, ["Bun", "See? Nothing. I'm great at this."], { s: "power" }, { fx: "dark" }, { w: 1.6 }, ["Bun", "I'm bad at this."], { s: "thud" }, { add: ["Bear", 785, 408, 11, { smile: true, dark: 0.55 }] }, { w: 2 },
  ["Bear", "Welcome to the stage."], ["Bear", "I was told to smile. So I smile at everything. Even the dark."], ["Bun", "Great. Love that. Stay over there."], ["Bear", "Are you an audience?"], ["Bun", "I'm a guard!"], ["Bear", "…Nobody has come to guard us before."], { mv: ["Bun", 420, 0.4, 560] }, { n: "Bun spends the rest of the night under the desk." }] },
{ set: "stage", mood: "creep", clock: "12 AM", cam: "CAM 1 · STAGE", cast: {}, beats: [
  { n: "Midnight. The camera shows the whole crew, stopping at once." }, { add: ["Bear", 220, 520, 8, { dark: 0.3 }] }, { add: ["Hen", 390, 520, 8, { dark: 0.3 }] }, { add: ["Bunny", 570, 520, 8, { dark: 0.3 }] }, { add: ["Fox", 740, 520, 8, { dark: 0.3 }] }, { s: "bell" }, { w: 1.5 },
  ["All", "NOBODY MAY BE ON THE STAGE AFTER MIDNIGHT."], { n: "The stage is empty. So why is the curtain moving?" }, { fx: "sway" }, { w: 3 }] },
// ---------- Tuesday ----------
card("TUESDAY", "The Scraping"),
{ set: "hall", mood: "creep", clock: "1 AM", cast: { Bun: [640, 470, 10, { cap: true }] }, beats: [
  ["Bun", "Hall check. Quick one. In and out."], { s: "scrape" }, { fx: "vent" }, { w: 1.5 }, ["Bun", "That's a pipe. Pipes say skrrrk."], { s: "scrape" }, { add: ["Bunny", -120, 470, 11, {}] }, { s: "run" }, { mv: ["Bunny", 400, 1.2] }, { w: 1.4 },
  ["Bunny", "Please. Leave your light on."], ["Bun", "You're not… chasing me?"], ["Bunny", "I'm running. There's scraping in the vent."], ["Bun", "You're a giant robot bunny."], ["Bunny", "Yes. A very nervous one."], { fx: "clear" }, ["Bun", "Fine. You can stay. But no smiling in the dark."], ["Bunny", "That's Bear."]] },
{ set: "office", mood: "sad", clock: "3 AM", cast: { Bun: [300, 500, 9, { cap: true }], Bunny: [650, 500, 10, {}] }, beats: [
  ["Bunny", "Can I ask you something?"], ["Bun", "Sure."], ["Bunny", "Are we good at our job?"], ["Bunny", "Nobody comes anymore. We still do the show. To the chairs."], { w: 1.2 }, ["Bun", "…I bet it's a really good show."], ["Bunny", "You could watch. Tomorrow."], ["Bun", "I'm not supposed to go on the stage."], ["Bunny", "Watching isn't on it."], { st: ["Bunny", { eyes: "happy" }] }, ["Bun", "Okay. Tomorrow."]] },
{ set: "hall", mood: "box", day: true, cast: {}, beats: [{ n: "Morning. Under the vent: a torn ear." }, { fx: "ear" }, { w: 2 }, { n: "A lamb's ear. There is no lamb in the crew." }] },
// ---------- Wednesday ----------
card("WEDNESDAY", "The Show"),
{ set: "diner", mood: "show", cast: { Bun: [700, 480, 9, { cap: true }], Bear: [130, 388, 7, { smile: true }], Hen: [215, 392, 6, {}], Bunny: [300, 388, 7, {}], Fox: [385, 392, 6, {}] }, beats: [
  { fx: "spot" }, ["Bear", "Goooood evening, everybody!"], ["Bear", "…Good evening, one body."], ["Bun", "Woo!"], { fx: "dance" }, { n: "Bear sings. Hen keeps the beat. Fox does far too many spins." }, { mv: ["Fox", 560, 0.8, 420] }, { w: 1 }, { mv: ["Fox", 385, 0.8, 392] }, { w: 4 }, { fx: "still" },
  ["Fox", "Did you see the third spin? Did you see it?"], ["Bun", "I saw all eleven."], ["Fox", "I can't stop. If I stop, I think."], ["Bun", "About what?"], ["Fox", "About boxes."]] },
{ set: "office", mood: "warm", clock: "4 AM", cast: { Bun: [330, 500, 9, { cap: true }], Hen: [640, 500, 9, {}] }, beats: [
  ["Hen", "One door. Two doors. Three. …Four."], ["Bun", "Hen. There are two doors."], ["Hen", "Every night I count. Every night there is one more."], ["Bun", "Let's count together. One."], ["Hen", "One."], ["Bun", "Two. And that's all of them."], ["Hen", "…Two."], { st: ["Hen", { eyes: "happy" }] }, ["Hen", "Nobody ever stayed to count with me."], ["Hen", "Will you be here next week?"], { w: 2 }, ["Bun", "…Next week. Sure."], { st: ["Hen", { eyes: "" }] }, { n: "It is the first lie Bun has ever felt in the stomach." }] },
{ set: "town", mood: "sad", cast: { Bun: [380, 470, 11, { cap: true }], Blip: [600, 470, 11, {}] }, beats: [
  ["Blip", "You look terrible. Is it the robots?"], ["Bun", "They're nice. That's the problem."], ["Bun", "Friday they go for scrap, and I'm not allowed to say."], ["Blip", "Then what are you going to do?"], ["Bun", "Get paid. Get sparkly. That's the plan."], ["Blip", "Is it still a good plan?"], { w: 2 }] },
// ---------- Thursday ----------
card("THURSDAY", "The Boxes"),
{ set: "backroom", mood: "creep", clock: "12 AM", cast: { Bun: [800, 500, 9, { cap: true }], Fox: [120, 500, 10, {}] }, beats: [
  ["Fox", "They hum when I get close."], { s: "hum" }, { fx: "hum" }, { w: 2.5 }, ["Bun", "Maybe we don't open the humming boxes."], ["Fox", "I have to know."], { mv: ["Fox", 330, 0.8] }, { w: 0.8 }, { fx: "open" }, { s: "rip" }, { w: 1 }, { s: "rip" }, { w: 1 }, { s: "rip" }, { w: 1.4 },
  ["Fox", "Empty. All five."], ["Bun", "There are posters in the bottom."], { fx: "oldposter" }, { w: 2 }, { n: "An old poster. The same stage. A different crew, their faces scratched out." }, ["Fox", "That's… before us."], ["Bun", "What happened to them?"], ["Fox", "Someone sent a truck."]] },
{ set: "office", mood: "sad", clock: "2 AM", cast: { Bun: [260, 500, 9, { cap: true }], Fox: [470, 500, 9, {}] }, beats: [
  { add: ["Bear", 785, 408, 11, { smile: true }] }, { n: "Bear has found a paper on the desk." }, { fx: "order" }, ["Bear", "“Friday, 6 AM. Four show robos. Scrap.”"], { st: ["Bear", { smile: false }] }, { s: "thud" }, { fx: "clear" }, { w: 1.5 }, ["Bear", "You knew."], ["Bun", "I was told not to say."], ["Bear", "Were you told to be our friend, too?"], ["Bun", "No. That part was me."], { add: ["Bunny", 120, 408, 10, {}] }, ["Bunny", "You said next week. You said it to Hen."], { w: 1.5 },
  ["Bear", "Get out of our diner."]] },
{ set: "street", mood: "sad", night: true, rain: true, cast: { Bun: [480, 500, 10, { cap: true }] }, beats: [{ s: "door" }, { w: 2 }, { n: "The door locks behind Bun." }, ["Bun", "I still get paid if I go home."], { w: 2 }, ["Bun", "Seven hundred and ninety-three more hearts than I had."], { w: 2 }, ["Bun", "…Why does that sound so bad?"]] },
// ---------- Friday ----------
card("FRIDAY", "The Audience"),
{ set: "town", mood: "sad", cast: { Bun: [200, 470, 11, { cap: true }], Blip: [460, 470, 11, {}], Slime: [660, 478, 10, {}], Yeti: [850, 470, 10, {}] }, beats: [
  ["Bun", "A diner can't close if it's full. So we fill it."], ["Blip", "With who? Nobody's gone in for a year."], ["Bun", "They forgot how good it is. We remind them."], ["Slime", "With what?"], ["Bun", "Posters. Lots of posters."], ["Blip", "Posters cost hearts. You have seven."], ["Bun", "I have seven, plus this week's pay."], { w: 1.5 }, ["Blip", "That's your sparkle."], { w: 2 }, ["Bun", "Yeah."], ["Yeti", "I'll… help…"], ["Slime", "I'll only eat some of the posters."]] },
{ set: "town", mood: "show", cast: { Bun: [150, 470, 10, { cap: true }], Blip: [420, 474, 9, {}], Slime: [640, 480, 9, {}], Yeti: [860, 470, 9, {}] }, beats: [
  { fx: "posters" }, { n: "They put a poster on every wall, door, tree and Yeti." }, { mv: ["Bun", 800, 4] }, { mv: ["Blip", 120, 4] }, { mv: ["Slime", 300, 4] }, { w: 4 }, ["Yeti", "I… put… one… up…"], { n: "Everyone else put up four hundred." }] },
{ set: "diner", mood: "sad", cast: { Bear: [200, 392, 7, {}], Bunny: [330, 392, 7, {}], Hen: [110, 396, 6, {}], Fox: [420, 396, 6, {}] }, beats: [
  { n: "Eleven at night. The crew sits on the edge of the stage." }, ["Hen", "One chair. Two chairs. Nobody."], ["Bunny", "I miss the guard."], ["Bear", "The guard lied."], ["Fox", "The guard watched all eleven spins."], { w: 1.5 }, { s: "door" }, { add: ["Bun", 1080, 480, 9, { cap: true }] }, { mv: ["Bun", 700, 1.6] }, { w: 1.8 },
  ["Bun", "I should have told you. I'm sorry."], ["Bun", "You don't have to forgive me. Just do one show."], ["Bear", "To the chairs?"], { fx: "crowd" }, { s: "cheer" }, { w: 2.5 }, ["Bear", "…Those are not chairs."], { st: ["Bear", { smile: true }] }, ["Bun", "The whole town came."]] },
{ set: "diner", mood: "show", cast: { Bear: [130, 388, 7, { smile: true }], Hen: [215, 392, 6, {}], Bunny: [300, 388, 7, {}], Fox: [385, 392, 6, {}], Bun: [640, 478, 8, { cap: true }] }, keepCrowd: true, beats: [
  { fx: "spot" }, { fx: "dance" }, ["Bear", "Goooooood evening, EVERYBODY!"], { s: "cheer" }, { n: "It is the best show Goldie's has had in years." }, { w: 3 }, { mv: ["Fox", 560, 0.8, 420] }, { w: 1 }, { mv: ["Fox", 385, 0.8, 392] }, { w: 2 }, ["Manager", "What is all this noise?"], ["Bun", "Customers."], ["Manager", "…How many?"], ["Blip", "All of us."], ["Manager", "Hm. The truck is still booked for six. Show me it lasts the night."]] },
{ set: "diner", mood: "creep", clock: "11:59", keepCrowd: true, cast: { Bear: [78, 388, 5.4, {}], Hen: [164, 392, 5.4, {}], Bunny: [250, 388, 5.4, {}], Fox: [336, 392, 5.4, {}], Bun: [640, 478, 8, { cap: true }] }, beats: [
  { s: "tick" }, { w: 1.5 }, ["Bear", "It's almost midnight. We have to get off."], ["Bun", "If you stop now, they go home."], ["All", "NOBODY MAY BE ON THE STAGE AFTER MIDNIGHT."], ["Bun", "Who gave you that rule?"], ["Bear", "It was there when they switched us on."], ["Bun", "Then it was never about you."], ["Bear", "What if something happens?"], ["Bun", "Then it happens to me first."], { s: "step" }, { mv: ["Bun", 440, 2.2, 390] }, { w: 2.4 }, { s: "bell" }, { fx: "midnight" }, { w: 3.5 },
  ["Bun", "…See? Still here."], { st: ["Bear", { smile: true }] }, ["Bear", "Ladies, gentlemen and Slimes… ONE MORE SONG!"], { s: "cheer" }, { fx: "clearfx" }] },
{ set: "diner", mood: "show", keepCrowd: true, cast: { Bear: [76, 390, 5.4, { smile: true }], Bun: [166, 392, 5.4, { cap: true }], Hen: [258, 392, 5.4, { eyes: "happy" }], Bunny: [348, 390, 5.4, { eyes: "happy" }], Fox: [438, 394, 5.4, {}] }, beats: [{ fx: "spot" }, { fx: "dance" }, { fx: "confetti" }, { n: "They play until the sun comes up." }, { w: 7 }] },
{ set: "street", mood: "warm", cast: { Bun: [300, 505, 8, { cap: true }], Bear: [480, 505, 8, { smile: true }], Blip: [660, 505, 8, {}] }, beats: [
  { fx: "truck" }, { n: "Six in the morning. The truck arrives." }, ["Manager", "Turn it around. We're open Monday."], { s: "truck" }, { fx: "leave" }, { w: 3 }, ["Bear", "You spent your sparkle on us."], ["Bun", "I'll earn it again."], ["Bun", "I hear there's a night guard job."], ["Blip", "You scream at toast."], ["Bun", "Still different."]] },
// ---------- after ----------
{ set: "diner", mood: "box", cast: { Bear: [130, 388, 7, { smile: true }], Hen: [215, 392, 6, {}], Bunny: [300, 388, 7, {}], Fox: [385, 392, 6, {}] }, beats: [
  { n: "Monday night. Everyone has gone home." }, { fx: "spot" }, ["Bear", "Good night, nobody."], { fx: "bow" }, { w: 2.5 }, { s: "clap" }, { w: 2.2 }, ["Hen", "One clap. Two claps."], { s: "clap" }, ["Hen", "Three. Four. …Five."], { fx: "eyes" }, { s: "clap" }, { w: 3 }, { st: ["Bear", { smile: false }] }, ["Bear", "Guard? There's someone on the stage."], { s: "stop" }, { fx: "black" }, { s: "wind" }, { w: 2 }, { s: "tick" }, { w: 1 }, { s: "tick" }, { w: 1 }, { s: "tick" }, { w: 1 }] },
{ set: "black", mood: "box", cast: {}, beats: [{ fx: "end" }, { w: 7 }] },
];
