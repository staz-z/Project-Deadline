/* ============================================================
   PROJECT DEADLINE: ASSIGNMENT LIBRARY
   Each day the game picks some of these at random.
   category    : administration, technical, creative, communication or operations
   difficulty  : 1 (routine), 2 (demanding) or 3 (gruelling)
   hours       : time needed. A working day has 8 hours (see config.js).
   score       : base performance points (Chapter 6 adds bonuses and multipliers)
   To add an assignment, copy a line, give it a new unique id and edit the values.
   Four per category for now; more arrive once the mechanics are proven.
   ============================================================ */
Deadline.TaskData = [
  // Administration
  { id: 'admin-expenses',  category: 'administration', name: 'Reconcile the expenses',        difficulty: 1, hours: 2, score: 12, description: 'Match 400 receipts to 380 transactions. The remaining twenty are a matter for Finance\u2019s conscience.' },
  { id: 'admin-form',      category: 'administration', name: 'File Form 27-B',                difficulty: 1, hours: 1, score: 6,  description: 'Required before Form 27-C. Form 27-A has been lost, and nobody will say how.' },
  { id: 'admin-cupboard',  category: 'administration', name: 'Audit the stationery cupboard', difficulty: 2, hours: 3, score: 21, description: 'Establish who has been taking the good pens, and why they keep taking them.' },
  { id: 'admin-report',    category: 'administration', name: 'Draft the compliance report',   difficulty: 3, hours: 4, score: 36, description: 'Forty pages that nobody will read, every one of which must be accurate.' },

  // Technical
  { id: 'tech-server',     category: 'technical',      name: 'Restart the server',            difficulty: 1, hours: 1, score: 6,  description: 'Turn it off and on again, with ceremony.' },
  { id: 'tech-badge',      category: 'technical',      name: 'Patch the badge reader',        difficulty: 2, hours: 2, score: 14, description: 'The reader accepts everyone\u2019s badge except yours. It has been like this for some time.' },
  { id: 'tech-invoice',    category: 'technical',      name: 'Debug the invoicing system',    difficulty: 2, hours: 3, score: 22, description: 'The fault is in the code. The code is in a language no one remembers choosing.' },
  { id: 'tech-database',   category: 'technical',      name: 'Migrate the legacy database',   difficulty: 3, hours: 4, score: 38, description: 'Move twenty years of data out of a system that is technically still on fire.' },

  // Creative
  { id: 'crea-name',       category: 'creative',       name: 'Name the new initiative',       difficulty: 1, hours: 1, score: 7,  description: 'It must sound dynamic, humble and legally distinct from last year\u2019s initiative.' },
  { id: 'crea-poster',     category: 'creative',       name: 'Write the values poster',       difficulty: 2, hours: 2, score: 13, description: 'Integrity, Agility, Synergy and, after a vote, Snacks.' },
  { id: 'crea-deck',       category: 'creative',       name: 'Design the all-hands deck',     difficulty: 2, hours: 3, score: 20, description: 'Eighty slides, one idea, and a diagram that suggests a second idea.' },
  { id: 'crea-breakroom',  category: 'creative',       name: 'Rebrand the break room',        difficulty: 3, hours: 4, score: 35, description: 'Management wants it to feel less like a break and more like a room.' },

  // Communication
  { id: 'comm-client',     category: 'communication',  name: 'Reply to the client email',     difficulty: 1, hours: 1, score: 6,  description: 'They are not angry. They are \u201cfollowing up\u201d, for the fourth time.' },
  { id: 'comm-standup',    category: 'communication',  name: 'Host the stand-up meeting',     difficulty: 1, hours: 2, score: 11, description: 'Fifteen minutes, scheduled for forty-five, attended by everyone except the person who called it.' },
  { id: 'comm-apology',    category: 'communication',  name: 'Draft the apology email',       difficulty: 2, hours: 2, score: 14, description: 'Sincere, vague and entirely free of verbs that admit anything.' },
  { id: 'comm-thermostat', category: 'communication',  name: 'Mediate the thermostat dispute', difficulty: 3, hours: 3, score: 27, description: 'Two departments, one dial, and a history that neither will discuss.' },

  // Operations
  { id: 'ops-room',        category: 'operations',     name: 'Book the meeting room',         difficulty: 1, hours: 1, score: 5,  description: 'It is booked. It was always booked. Find out by whom.' },
  { id: 'ops-chairs',      category: 'operations',     name: 'Order replacement chairs',      difficulty: 2, hours: 2, score: 13, description: 'Procurement has approved a chair. Singular.' },
  { id: 'ops-filing',      category: 'operations',     name: 'Reorganise the filing system',  difficulty: 2, hours: 3, score: 19, description: 'The old system was alphabetical. The new system is whatever you decide, and you will be asked to defend it.' },
  { id: 'ops-move',        category: 'operations',     name: 'Coordinate the relocation',     difficulty: 3, hours: 4, score: 37, description: 'Fourteen desks, three floors, and one lift that is still in reflection.' }
];
