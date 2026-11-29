/* ============================================================
   PROJECT DEADLINE: STORY DATA (Chapter 12)
   Every character, conversation, email and notice is written here, so you can change the story without touching the engine.
   British English. Use straight quotes. Each conversation (a "sequence") looks like this:

     'my-sequence': { lines: [
        { who: 'richard', text: 'Something he says.' },                               a line of dialogue
        { who: 'narrator', text: 'Something that happens.', scene: 'floor' },        scene / sfx are optional extras
        { choices: [                                                                   the player answers
            { label: 'What you say', rel: 1, flag: 'someFlag', reply: [ { who: 'richard', text: 'His answer.' } ] },
            { label: 'Another answer', rel: { tom: 1 } } ] },
        { page: { kind: 'email', from: 'Tom Bellamy', subject: 'Hello', body: ['Paragraph one.', 'Paragraph two.'] } }   an email or notice card
        { who: 'richard', ask: 'name', text: 'And you are...?' }                                   a line, then a box where the player types their name
     ] }
   In any text, {name} becomes the player's name.

   Any line or choice can have a condition, cond: { flag: 'x' } (is set), { not: 'x' }, { is: ['x', 'value'] },
   { rel: ['richard', 2] } (at least 2) or { rel: ['richard', null, 1] } (at most 1).
   A choice can change relationships: rel: 1 means Richard, or rel: { tom: 1 }. Keep these small: they only colour the dialogue.

   BEATS say when a sequence appears. when.event is one of:
     dayStart (a working day begins), promotion (a review was passed and you rose a rank), warning (a review was failed),
     won (the campaign was completed), fired (you were let go).
   Other conditions: week, day, rank (exact), minRank, minWeek, flag, not, seen (another beat has already played).
   Each beat plays once per campaign, and at most one dayStart beat plays per day, so the story never piles up.
   The five ranks are the ones in js/data/config.js: 0 Trainee Associate, 1 Associate, 2 Senior Associate, 3 Team Lead, 4 Director.
   ============================================================ */
Deadline.StoryData = {

  /* --- Characters. look draws the pixel portrait (see js/ui/portraits.js). voice is the pitch of the typing beeps. --- */
  characters: {
    narrator: { name: "", voice: 0.7, plain: true },
    you:      { name: "You", voice: 1.0, silhouette: true },
    richard:  { name: "Richard Hayes", role: "Department Manager", voice: 0.62, accent: "#a62c3b",
                look: { skin: "#e8b894", hair: "#8d909c", suit: "#2b2f4a", tie: "#a62c3b", collar: "#f2f2f2", glasses: true, hairStyle: "short" } },
    priya:    { name: "Priya Nair", role: "HR Business Partner", voice: 1.12, accent: "#2f8f8a",
                look: { skin: "#b9835a", hair: "#1b1420", suit: "#2f7d78", tie: "#e0b84a", collar: "#f2f2f2", hairStyle: "long" } },
    tom:      { name: "Tom Bellamy", role: "Operations Associate", voice: 1.3, accent: "#5f8f4a",
                look: { skin: "#f0c8a0", hair: "#6b4a2e", suit: "#5f7f4a", tie: "#e8e0c8", collar: "#e8e0c8", hairStyle: "messy" } },
    nexus:    { name: "NEXUS GROUP", role: "Internal Communications", voice: 0.9, accent: "#7b4fd6", emblem: true }
  },

  /* --- Conversations --- */
  sequences: {

    /* The opening: reception, then the fourth floor. About two to three minutes. */
    'intro-lobby': { lines: [
      { who: "narrator", scene: "lobby", sfx: "bell", text: "Monday, 08:57. NEXUS GROUP, Tower One. The lobby smells of carpet, ambition and quietly burnt coffee." },
      { who: "narrator", text: "This is your first day. You arrived three minutes early, which is either keen or suspicious. At NEXUS GROUP it is both." },
      { who: "narrator", text: "A man in a very sharp suit is already walking towards you. He is holding a clipboard. He is not smiling." },
      { who: "richard", sfx: "door", text: "You must be the new hire. Richard Hayes, Department Manager." },
      { who: "richard", ask: "name", text: "I have your file here, but the name field is blank. HR assures me that is a clerical matter. And you are...?" },
      { who: "richard", text: "{name}. Yes. That matches the paperwork. Barely." },
      { who: "richard", text: "You are three minutes early. Noted. Do not make it a habit; I will only start expecting it." },
      { choices: [
        { label: "Good morning, Mr Hayes. I'm delighted to be here.", rel: 1,
          reply: [ { who: "richard", text: "Delighted. We will see how long that lasts. Still, good manners. They are rarer than you would think." } ] },
        { label: "Thanks. Where do I sit?",
          reply: [ { who: "richard", text: "Direct. Efficient. Good. Follow me." } ] },
        { label: "Is the coffee really unlimited?", flag: "askedCoffee", rel: -1,
          reply: [ { who: "richard", text: "The coffee is unlimited. Your time is not. Choose accordingly." } ] }
      ] },
      { who: "richard", text: "Welcome to NEXUS GROUP. I hope you understand that we value efficiency here. Your desk has already been assigned. Your performance targets have already been calculated. And HR assures me you've read the employee handbook. I wouldn't recommend testing that last part." },
      { who: "narrator", text: "You have not read the employee handbook. Nobody has. It is four hundred pages long and has no index." },
      { who: "richard", text: "My department runs operations for the entire building. Everything that works, works because someone on my floor was told to make it work." },
      { who: "richard", text: "You will be rated on points, a daily quota and a weekly review. Meet your quota and you rise. Miss it and you receive a letter. Miss it twice and you receive a cardboard box." },
      { who: "richard", scene: "floor", sfx: "swoosh", text: "The lift is for executives. You will use the stairs. Fourth floor." },
      { who: "narrator", text: "Fourth floor. Open plan. Forty desks, one plant and a poster that says EMBRACE PRESSURE." },
      { who: "richard", text: "This is yours. The one nobody has decorated. Decorations require approval, and approval requires a form." },
      { who: "richard", text: "Sit. I will show you how this works. Pay attention. I do not enjoy repeating myself." }
    ] },

    'intro-desk': { lines: [
      { who: "richard", text: "This is your desk. Everything you need is on it. Everything you do will be measured." },
      { who: "richard", text: "Your first assignments are already in the inbox. I have selected nothing for you. That would be coddling." },
      { who: "richard", text: "I will talk you through it. You do the clicking. Do not worry, I will be watching." }
    ] },

    'tutorial-done': { lines: [
      { who: "richard", text: "That is everything, {name}. The rest you will learn the way everyone does: by getting it wrong in front of me." },
      { who: "richard", cond: { rel: ["richard", 1] }, text: "You are paying attention. I have noticed. Do not let it go to your head." },
      { who: "richard", cond: { rel: ["richard", null, 0] }, text: "I expect results, not charm. Fortunately, you have only yourself to blame for either." }
    ] },

    /* The morning after your first working day. Richard's reaction depends on how it went. */
    'first-day': { lines: [
      { who: "richard", cond: { not: "introSeen" }, text: "We have not been formally introduced. Richard Hayes, Department Manager. You missed the welcome. I did not." },
      { who: "richard", cond: { is: ["day1", "met"] }, text: "Acceptable. Don't let it become a habit of disappointing me." },
      { choices: [
        { label: "Thank you, Mr Hayes.", rel: 1, cond: { is: ["day1", "met"] },
          reply: [ { who: "richard", text: "Do not thank me. Repeat it." } ] },
        { label: "Was that a compliment?", flag: "askedCompliment", cond: { is: ["day1", "met"] },
          reply: [ { who: "richard", text: "That was an observation. Compliments are not budgeted." } ] },
        { label: "(Say nothing.)", rel: 1, cond: { is: ["day1", "met"] },
          reply: [ { who: "richard", text: "Good. Efficiency includes knowing when to stop talking." } ] }
      ] },
      { who: "richard", cond: { is: ["day1", "missed"] }, text: "You attended. That is not the same as performing. We will discuss the difference." },
      { who: "richard", cond: { is: ["day1", "missed"] }, text: "Today I would like to see the quota. Not a good effort. The quota." },
      { who: "richard", cond: { is: ["day1", "rest"] }, text: "A rest day. On day one. Bold." },
      { who: "richard", cond: { is: ["day1", "rest"] }, text: "I assume you have a plan. I would hate to discover you have an attitude." }
    ] },

    'w1d5-hr': { lines: [
      { who: "priya", text: "Hello! Priya Nair, HR. I wanted to catch you before your first performance review." },
      { who: "priya", text: "I have a short form. It confirms that you have read the form that confirms you have read the handbook." },
      { choices: [
        { label: "Sign it straight away.", flag: "signedBlind", rel: { priya: 1 },
          reply: [ { who: "priya", text: "Wonderful. Fastest signature this quarter. I will not say what that implies." } ] },
        { label: "Read it first.", flag: "readForm",
          reply: [ { who: "priya", text: "Oh. Nobody reads it. It says you agree to everything, only in nicer words." } ] }
      ] },
      { who: "priya", text: "Good luck this afternoon. Richard is fair. Strict, but fair. Mostly in that order." }
    ] },

    'tom-intro': { lines: [
      { who: "tom", text: "Hi! Tom Bellamy, Operations. Two desks down. You can hear my chair." },
      { who: "tom", text: "Word of advice: Richard never says well done. If he says \"acceptable\", frame it." },
      { choices: [
        { label: "Is he always like that?", rel: { tom: 1 }, flag: "tomFriend",
          reply: [ { who: "tom", text: "Always. Last year he told a man who saved the server room that his work was \"adequate\". The man has it printed. On the wall." } ] },
        { label: "What is the Friday buffet like?",
          reply: [ { who: "tom", text: "Beige. Optimistic. Avoid the egg." } ] }
      ] }
    ] },

    'w2-kitchen': { lines: [
      { page: { kind: "email", from: "Tom Bellamy", subject: "Kitchen situation (urgent, apparently)",
        body: [ "Quick heads-up. Product have claimed the third-floor kitchen. Management have not decided who owns the kettle.",
                "Choose your allies carefully. Nobody on this floor has forgotten the Stapler Incident." ] },
        choices: [
          { label: "Reply: I'm staying neutral.", flag: "kitchenNeutral" },
          { label: "Reply: Operations forever.", flag: "kitchenOps", rel: { tom: 1 },
            reply: [ { who: "tom", text: "That is the spirit. Also, a warning: it is going to be a long month." } ] }
        ] }
    ] },

    'promo-1': { lines: [
      { who: "richard", text: "Associate. A new title and a larger quota. Both will be tested." },
      { who: "richard", cond: { rel: ["richard", 2] }, text: "You have been consistent. Consistency is what I ask for. It is also what I rarely get." },
      { who: "richard", cond: { rel: ["richard", null, 1] }, text: "You have been adequate. Aim higher. Adequate is where careers go to retire." }
    ] },

    'w1d3-notice': { lines: [
      { page: { kind: "notice", from: "NEXUS GROUP Internal Communications", subject: "ALL STAFF NOTICE",
        body: [ "Mandatory Fun resumes this Friday at 16:45. Attendance is voluntary in the same way that gravity is optional.",
                "Please do not treat the buffet as lunch." ] } }
    ] },

    'promo-2': { lines: [
      { who: "richard", text: "Senior Associate. Larger assignments. Fewer excuses." },
      { who: "richard", text: "Your quota has risen. So has my interest in your results." },
      { who: "richard", cond: { rel: ["richard", 3] }, text: "Your numbers have been noticed. Upstairs, not just by me. Try not to look pleased about it." },
      { who: "richard", cond: { rel: ["richard", null, 2] }, text: "Try to keep your numbers worth noticing." }
    ] },

    'w3-board': { lines: [
      { page: { kind: "notice", from: "NEXUS GROUP Internal Communications", subject: "TOP PERFORMER BOARD",
        body: [ "The names of this month's highest-scoring staff are now displayed in reception.",
                "The names of the lowest-scoring staff are also displayed in reception. Please do not take it personally." ] } },
      { who: "tom", text: "There is a board now. You are on it. I have not worked out which end." },
      { choices: [
        { label: "I intend to be at the top.", flag: "competitive",
          reply: [ { who: "tom", text: "Ambitious. I will remember to say I knew you when." } ] },
        { label: "Everyone deserves a fair chance.", flag: "fair", rel: { tom: 1 },
          reply: [ { who: "tom", text: "That is a lovely thing to say. Please do not say it in front of Richard." } ] }
      ] }
    ] },

    'promo-3': { lines: [
      { who: "priya", text: "Team Lead! Congratulations. A quick HR note: you now manage nobody, but you are responsible for everybody." },
      { who: "priya", text: "Between us, some reviews seem to be decided before the performance. I do not know why I said that. Please forget it." },
      { who: "priya", cond: { flag: "signedBlind" }, text: "And that form you signed without reading? It was fine. I think. I would still read the next one." }
    ] },

    'w4-meeting': { lines: [
      { who: "richard", text: "Senior management will want to meet you soon. When they do, be brief. Be useful. Do not mention the kettle." },
      { who: "richard", text: "And do not ask what happened to the last Team Lead. It was a promotion. Probably." },
      { who: "richard", cond: { rel: ["richard", 3] }, text: "That was a joke. I am told they are possible." }
    ] },

    'promo-4': { lines: [
      { who: "richard", text: "Director. The top of the ladder." },
      { who: "richard", text: "You will want to know what is above it. Nothing. That is the point of a ladder: there is a top, and there is the part you are standing on." }
    ] },

    'w5-truth': { lines: [
      { who: "richard", text: "Everyone on this floor believes the ladder is about performance. Performance is how we decide who is allowed to stay on it." },
      { who: "richard", text: "I was where you are. The person I replaced is elsewhere now. In a nicer building, I am told." },
      { choices: [
        { label: "Is that a warning?", rel: 1,
          reply: [ { who: "richard", text: "It is context. Context is the only thing I give away for free." } ] },
        { label: "Do you ever regret it?",
          reply: [ { who: "richard", text: "Regret is inefficient. Ask me again when you have a reason to." } ] }
      ] }
    ] },

    'review-warning': { lines: [
      { who: "richard", text: "A warning. It is not a punishment. It is paperwork with consequences." },
      { who: "richard", cond: { rel: ["richard", 2] }, text: "I expected better. Which, I suppose, is a compliment." },
      { who: "richard", cond: { rel: ["richard", null, 1] }, text: "Another one and the paperwork becomes a cardboard box. I would prefer not to order the box." }
    ] },

    'ending-won': { lines: [
      { who: "richard", text: "{name}. Director of Operations." },
      { who: "richard", text: "I will say this once, and I will deny it later. That was impressive." },
      { who: "narrator", text: "He walks away. You are fairly sure he smiled. You are fairly sure it was a trick of the light." }
    ] },

    'ending-fired': { lines: [
      { who: "richard", text: "This is not personal. It is procedural." },
      { who: "richard", text: "Your badge has been deactivated. Your stapler has been reassigned. Please take your things." },
      { who: "richard", cond: { rel: ["richard", 3] }, text: "For what it is worth, you were better than the numbers suggest. Do not repeat that." }
    ] }
  },

  /* --- When each sequence appears --- */
  beats: [
    { id: 'first-day',   seq: 'first-day',      when: { event: 'dayStart', week: 1, day: 2 } },
    { id: 'w1d3-notice', seq: 'w1d3-notice',    when: { event: 'dayStart', week: 1, day: 3 } },
    { id: 'w1d5-hr',     seq: 'w1d5-hr',        when: { event: 'dayStart', week: 1, day: 5 } },
    { id: 'promo-1',     seq: 'promo-1',        when: { event: 'promotion', rank: 1 } },
    { id: 'tom-intro',   seq: 'tom-intro',      when: { event: 'dayStart', minRank: 1, minWeek: 2 } },
    { id: 'w2-kitchen',  seq: 'w2-kitchen',     when: { event: 'dayStart', minRank: 1, minWeek: 2, seen: 'tom-intro' } },
    { id: 'promo-2',     seq: 'promo-2',        when: { event: 'promotion', rank: 2 } },
    { id: 'w3-board',    seq: 'w3-board',       when: { event: 'dayStart', minRank: 2, minWeek: 3 } },
    { id: 'promo-3',     seq: 'promo-3',        when: { event: 'promotion', rank: 3 } },
    { id: 'w4-meeting',  seq: 'w4-meeting',     when: { event: 'dayStart', minRank: 3, minWeek: 4 } },
    { id: 'promo-4',     seq: 'promo-4',        when: { event: 'promotion', rank: 4 } },
    { id: 'w5-truth',    seq: 'w5-truth',       when: { event: 'dayStart', minRank: 4, minWeek: 5 } },
    { id: 'review-warn', seq: 'review-warning', when: { event: 'warning' }, repeat: true },
    { id: 'ending-won',  seq: 'ending-won',     when: { event: 'won' } },
    { id: 'ending-fired', seq: 'ending-fired',  when: { event: 'fired' } }
  ]
};
