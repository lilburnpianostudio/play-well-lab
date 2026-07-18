/* Chord Compass — shared chord detection engine & content data.
   Part of Play Well Lab (Thomas Music Studio).
   Used by chord-compass.html, circle-of-fifths.html and chord-compass-admin.html.
   Edit CORE_QUALITIES / TENSION_FLAVORS via the admin tool, or directly here.

   NOTE FOR EDITORS: the admin tool rebuilds this whole file on save from the
   live, loaded engine (see ENGINE_MANIFEST at the bottom). Function bodies and
   their inner comments survive a save; comments BETWEEN declarations live in
   the manifest's `comment` fields. If you add a new top-level declaration,
   add it to ENGINE_MANIFEST and engineExports() or admin saves will drop it. */

// Conventional lead-sheet spellings: Db/Eb/Ab/Bb (flats) read more naturally
// than C#/D#/G#/A# for chord roots; F# is kept since F# major/minor chords
// are at least as common as Gb in the styles taught here.
const NOTE_NAMES = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const WHITE_PCS = [0,2,4,5,7,9,11];
const BLACK_PCS = [1,3,6,8,10];

// 2-note interval names (dyads)
const INTERVAL_NAMES = {
  1:'Minor 2nd', 2:'Major 2nd', 3:'Minor 3rd', 4:'Major 3rd', 5:'Perfect 4th',
  6:'Tritone', 7:'Perfect 5th', 8:'Minor 6th', 9:'Major 6th', 10:'Minor 7th', 11:'Major 7th'
};

// Leftover-interval -> tension label (relative to root, after core tones removed)
const TENSION_LABELS = {
  1:'♭9', 2:'9', 3:'♯9', 4:'3', 5:'11', 6:'♯11', 7:'5', 8:'♭13', 9:'13', 10:'♭7', 11:'Δ7'
};
// Display order for stacking multiple tensions in a chord name
const TENSION_ORDER = [1,2,3,5,6,8,9,4,7,10,11];

// Felt-experience flavor text for each tension, used to extend the education card
const TENSION_FLAVORS = {
  '♭9': 'a razor-sharp edge',
  '9': 'extra sparkle without added tension',
  '♯9': 'a bluesy, gritty color',
  '11': 'a cloudy, suspended quality',
  '♯11': 'a bright, lifted shimmer',
  '♭13': 'a darker, more ominous pull',
  '13': 'a warm, jazzy lift'
};

/* Core chord qualities. `intervals` = full interval set from root (always includes 0).
   The perfect 5th (interval 7), if present in `intervals`, is treated as OMITTABLE —
   a chord still counts as a match if every OTHER interval is present, even if the
   5th itself is missing from the played notes. This matches how musicians actually
   voice extended/altered chords (the 5th is the first thing left out).
   Order matters for tie-breaking when two qualities match equally well. */
const CORE_QUALITIES = [
  { key:'major', name:'Major', intervals:[0,4,7],
    plain:'Home Chord',
    theory:'A major triad: root, major 3rd, perfect 5th.',
    function:'Feels like home: stable and resolved. Often where a progression rests.',
    why:'This shape appears in hundreds of songs. Learning it in every key helps you recognize chord patterns faster.' },

  { key:'minor', name:'Minor', intervals:[0,3,7],
    plain:'Reflective Chord',
    theory:'A minor triad: root, minor 3rd, perfect 5th.',
    function:'Still settled, but carries more weight or longing than a major chord.',
    why:'Minor chords carry the emotional core of countless ballads and worship songs.' },

  { key:'diminished', name:'Diminished', intervals:[0,3,6],
    plain:'Edge-of-Your-Seat Chord',
    theory:'A diminished triad: root, minor 3rd, diminished 5th.',
    function:"Feels like it can't sit still: it wants to move somewhere right away.",
    why:'Diminished chords are great connector chords for smooth motion between other chords.' },

  { key:'augmented', name:'Augmented', intervals:[0,4,8],
    plain:'Floating Chord',
    theory:'An augmented triad: root, major 3rd, augmented 5th.',
    function:"Stretched and a bit dreamy: it doesn't want to land yet.",
    why:'Used for dreamy transitions and surprise moments in a progression.' },

  { key:'sus2', name:'Sus2', intervals:[0,2,7],
    plain:'Open-Air Chord',
    theory:'A major triad with the 3rd replaced by a major 2nd.',
    function:"Open and airy: neither happy nor sad, since there's no 3rd to color it.",
    why:'Great for spacious, modern pop and worship textures.' },

  { key:'sus4', name:'Sus4', intervals:[0,5,7],
    plain:'Question Chord',
    theory:'A major triad with the 3rd replaced by a perfect 4th.',
    function:'Hangs in the air, asking a question that the 3rd answers when it resolves.',
    why:"Common in worship intros: that 'waiting' sound right before a song settles in." },

  { key:'dom7', name:'Dominant 7', intervals:[0,4,7,10],
    plain:'Tension Chord',
    theory:'A major triad plus a minor 7th.',
    function:'This chord creates a feeling that something wants to happen next: it pulls toward home.',
    why:'V7 → I is one of the most common moves in music, and this chord is the engine behind countless resolutions.' },

  { key:'maj7', name:'Major 7', intervals:[0,4,7,11],
    plain:'Glowing Home Chord',
    theory:'A major triad plus a major 7th.',
    function:'Still feels like home, but glowing, with a little more color than a plain major.',
    why:'The dreamy chord behind jazz, neo-soul, and lo-fi piano styles.' },

  { key:'min7', name:'Minor 7', intervals:[0,3,7,10],
    plain:'Mellow Chord',
    theory:'A minor triad plus a minor 7th.',
    function:'Mellow and a little melancholy, but settled: less tense than a dominant 7.',
    why:'The backbone of jazz, R&B, and gospel grooves.' },

  { key:'m7b5', name:'Minor 7♭5', intervals:[0,3,6,10],
    plain:'Leaning Chord',
    theory:'A minor triad with a flatted 5th, plus a minor 7th (half-diminished).',
    function:"Sounds unsettled: like it's leaning forward, asking a question the next chord answers.",
    why:'Often the "2" chord in a minor ii-V-i, a key building block of jazz and gospel turnarounds.' },

  { key:'dim7', name:'Diminished 7', intervals:[0,3,6,9],
    plain:'Slippery Chord',
    theory:'A stack of minor 3rds: every note is a minor 3rd from the next.',
    function:'Tense and symmetrical: it can slide in almost any direction.',
    why:'A favorite passing chord for smooth chromatic movement between other chords.' },

  { key:'minMaj7', name:'Minor-Major 7', intervals:[0,3,7,11],
    plain:'Mysterious Chord',
    theory:'A minor triad plus a major 7th.',
    function:'Moody and a little mysterious: minor with a sharp edge on top.',
    why:'Famous for film-score tension and dramatic moments.' },

  { key:'dom7s5', name:'Dominant 7♯5', intervals:[0,4,8,10],
    plain:'Gritty Pull Chord',
    theory:'A dominant 7th chord with a raised 5th.',
    function:'Tense and a little gritty: it wants to resolve, but with extra pull.',
    why:'Adds an edge to a V7: common in gospel and blues turnarounds.' },

  { key:'dom7b5', name:'Dominant 7♭5', intervals:[0,4,6,10],
    plain:'Restless Chord',
    theory:'A dominant 7th chord with a lowered 5th.',
    function:'Restless and angular: a strong pull toward resolution.',
    why:'Common in jazz reharmonizations of dominant chords.' },

  { key:'dom7sus4', name:'Dominant 7sus4', intervals:[0,5,7,10],
    plain:'Suspended Tension Chord',
    theory:'A dominant 7th chord with the 3rd replaced by a perfect 4th.',
    function:"Hangs in suspension with extra pull from the 7th: it wants to resolve, but isn't in a hurry.",
    why:'A staple of gospel and worship vamps: it often sits on the V chord for measures before resolving.' },

  { key:'maj6', name:'Major 6', intervals:[0,4,7,9],
    plain:'Sweet Home Chord',
    theory:'A major triad plus a major 6th.',
    function:'Sweet and a little nostalgic: home, but softer than a plain major.',
    why:'A classic "old standards" sound: common in jazz and vintage pop endings.' },

  { key:'min6', name:'Minor 6', intervals:[0,3,7,9],
    plain:'Bittersweet Chord',
    theory:'A minor triad plus a major 6th.',
    function:'Bittersweet: minor with a touch of unresolved color.',
    why:'Common in jazz and film music for wistful moments.' },
];

const INV_NAMES = ['Root Position','1st Inversion','2nd Inversion','3rd Inversion','4th Inversion','5th Inversion'];

function setsEqual(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/* Build the dual-language education content for a detected chord. */
function buildEducation(core, tensions) {
  let theory = core.theory;
  let func = core.function;
  const why = core.why;

  if (tensions.length) {
    const labels = tensions.map(t => t.label);
    theory += ` This voicing also adds the ${labels.join(' and ')} for extra color.`;
    const flavors = tensions.map(t => TENSION_FLAVORS[t.label]).filter(Boolean);
    if (flavors.length) {
      func += ` The added ${labels.join(' and ')} brings ${flavors.join(' and ')}.`;
    }
  }

  return { plain: core.plain, theory, function: func, why };
}

/* Suggest 1-2 likely "next chord" destinations for the given chord, based on
   circle-of-fifths root motion (down a perfect 5th = (root+5)%12), with
   plain-language context referencing the 251 (ii-V-I) and 736 (vii°-iii-vi,
   part of the same descending-fifths chain) progressions. */
function getDestinations(root, core, tensions) {
  const downFifth = (root + 5) % 12;
  const n = pc => NOTE_NAMES[pc];
  const dests = [];

  switch (core.key) {
    case 'dom7':
    case 'dom7s5':
    case 'dom7b5':
    case 'dom7sus4':
      dests.push({
        name: `${n(downFifth)} Major 7`,
        context: `V7 → I: this chord wants to resolve down a perfect 5th to ${n(downFifth)}, one of the strongest pulls in music (the "1" of a 251).`
      });
      break;
    case 'major':
    case 'maj7':
      dests.push({
        name: `${n(downFifth)} Major 7`,
        context: `I → IV: moving down a perfect 5th continues the cycle, the same motion that drives a 251 or 736 progression.`
      });
      dests.push({
        name: `${n((root + 9) % 12)} Minor 7`,
        context: `I → vi: a gentle deceptive move to the relative minor, often where a new 251 or 736 chain begins.`
      });
      break;
    case 'min7':
    case 'minor':
      dests.push({
        name: `${n(downFifth)} Dominant 7`,
        context: `ii → V: this is the "2" of a 251, setting up a strong move to a V7 a perfect 5th below.`
      });
      dests.push({
        name: `${n(downFifth)} Minor 7`,
        context: `Falling a fifth at a time (as in a 736 progression), minor 7th chords often chain together before reaching the V7.`
      });
      break;
    case 'm7b5':
      dests.push({
        name: `${n(downFifth)} Minor 7`,
        context: `vii° → iii: in a 736 progression (or minor ii-V-i), a half-diminished chord falls a perfect 5th to a minor 7th.`
      });
      break;
    case 'maj6':
      dests.push({
        name: `${n(downFifth)} Major 7`,
        context: `I → IV: moving down a perfect 5th continues the cycle, the same motion that drives a 251 or 736 progression.`
      });
      dests.push({
        name: `${n((root + 9) % 12)} Minor 7`,
        context: `I → vi: a gentle deceptive move to the relative minor, often where a new 251 or 736 chain begins.`
      });
      break;
    case 'min6':
      dests.push({
        name: `${n(downFifth)} Dominant 7`,
        context: `ii → V: this is the "2" of a 251, setting up a strong move to a V7 a perfect 5th below.`
      });
      break;
    case 'minMaj7':
      dests.push({
        name: `${n(downFifth)} Dominant 7`,
        context: `i → V: in a minor key, the i chord often moves to a V7 a perfect 5th below before resolving back home.`
      });
      break;
    case 'sus2':
    case 'sus4':
      dests.push({
        name: `${n(root)} Major`,
        context: `Sus → I: the suspended note wants to resolve into the 3rd, landing on the plain major triad of the same root.`
      });
      break;
    case 'diminished':
    case 'dim7':
      dests.push({
        name: `${n((root + 1) % 12)} Minor 7`,
        context: `vii° → i: diminished chords are restless passing chords that often resolve up a half step to the chord built a half step above.`
      });
      break;
    case 'augmented':
      dests.push({
        name: `${n(downFifth)} Major`,
        context: `V+ → I: the raised 5th leans upward into the 3rd of a chord a perfect 5th below, the same pull as a dominant resolution.`
      });
      break;
  }

  return dests;
}

// Roman-numeral function of a chord's root within a chosen major key, e.g.
// a D minor chord in the key of C is "ii". Returns null if the root isn't
// one of the 7 diatonic scale degrees of that key.
const MAJOR_SCALE_STEPS = [0, 2, 4, 5, 7, 9, 11];
const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

function getRomanNumeral(root, core, keyPC) {
  const rel = (root - keyPC + 12) % 12;
  const degreeIdx = MAJOR_SCALE_STEPS.indexOf(rel);
  if (degreeIdx === -1) return null;

  let numeral = ROMAN_NUMERALS[degreeIdx];
  const minorish = core.key === 'minor' || core.key === 'min7' || core.key === 'min6' || core.key === 'minMaj7';
  const dimish = core.key === 'diminished' || core.key === 'dim7' || core.key === 'm7b5';

  if (minorish || dimish) numeral = numeral.toLowerCase();
  if (dimish) numeral += '°';
  if (core.key === 'augmented') numeral += '+';

  return numeral;
}

function isTertianStack(intervals) {
  // True when the interval set (semitone offsets from a root, including 0)
  // can be ordered as one complete, gapless chain of stacked thirds
  // (each step a minor or major 3rd): root-3rd-5th-7th-9th-...
  // e.g. {0,4,7,11,2} = F-A-C-E-G-style maj9 stack -> true;
  //      {0,4,5,7}   = a major triad plus an added 4th -> false.
  const remaining = new Set(intervals);
  remaining.delete(0);
  function climb(pos, left) {
    if (left.size === 0) return true;
    for (const step of [3, 4]) {
      const next = (pos + step) % 12;
      if (left.has(next)) {
        const rest = new Set(left);
        rest.delete(next);
        if (climb(next, rest)) return true;
      }
    }
    return false;
  }
  return climb(0, remaining);
}

function findChordCandidates(pcs) {
  // Match every core quality at every possible root within `pcs` (sorted
  // unique pitch classes). The perfect 5th is omittable; any other missing
  // required interval disqualifies. Extra notes become tensions (leftover).
  // `score` reproduces the long-standing ranking used for ambiguity ties:
  // complete matches beat omitted-5th matches, larger qualities beat smaller,
  // fewer leftovers beat more.
  const candidates = [];
  for (const root of pcs) {
    const R = new Set(pcs.map(pc => (pc - root + 12) % 12));
    for (const core of CORE_QUALITIES) {
      const required = core.intervals.filter(iv => iv !== 7);
      if (!required.every(iv => R.has(iv))) continue;
      // Need at least the root + one other defining tone (no single-note "matches")
      if (core.intervals.length < 3) continue;

      const omittedFifth = core.intervals.includes(7) && !R.has(7);
      const leftover = [...R].filter(iv => !core.intervals.includes(iv)).sort((a,b)=>a-b);
      const score = (omittedFifth ? 0 : 1000) + core.intervals.length * 100 - leftover.length;

      candidates.push({ root, core, leftover, score, omittedFifth });
    }
  }
  return candidates;
}

/**
 * Detect a chord from a set of selected pitch classes.
 *
 * Bass-aware naming follows the §9.2 "best-match naming contest"
 * (prd-chord-finder.md): when a bass note is selected, the bass-rooted
 * reading of the FULL pitch set (Candidate A) competes against the
 * upper-structure-only reading with a slash suffix (Candidate B) on
 * cleanliness: a complete gapless stack of thirds beats a gappy voicing,
 * fewer tensions beat more, a complete quality beats an omitted-5th one.
 * Ties go to the bass-rooted reading. The education-card layer always
 * follows whichever name wins; the contest changes the technical name only.
 *
 * @param {number[]} uniquePCs - sorted unique pitch classes (0-11) of selected notes
 * @param {number} lowestPC - pitch class of the lowest-sounding selected note (for inversion naming)
 * @param {number|null} bassPC - separately-selected bass note pitch class, or null
 * @returns {object} result with name, detail, poly, root, core, tensions, chordTones, education
 */
function detectChord(uniquePCs, lowestPC, bassPC) {
  const hasBass = bassPC !== null && bassPC !== undefined && bassPC >= 0;
  const fullPCs = hasBass
    ? [...new Set([...uniquePCs, bassPC])].sort((a,b)=>a-b)
    : uniquePCs;

  // distinctCount rule (§9.2): the bass note counts toward how many distinct
  // pitch classes are sounding. Plain dyads still read as intervals, but a
  // 2-note upper voicing over a DIFFERENT bass note is a 3-note set and goes
  // through the chord-quality contest, not the interval path.
  if (fullPCs.length === 0) {
    return { type: 'empty', name: 'No chord yet', detail: 'Click 2+ keys on the keyboard' };
  }
  if (fullPCs.length === 1) {
    return { type: 'single', name: NOTE_NAMES[fullPCs[0]], detail: 'Single note' };
  }
  if (fullPCs.length === 2) {
    const interval = (fullPCs[1] - fullPCs[0] + 12) % 12;
    return {
      type: 'interval',
      name: `${NOTE_NAMES[fullPCs[0]]} + ${NOTE_NAMES[fullPCs[1]]}`,
      detail: INTERVAL_NAMES[interval] || 'Interval'
    };
  }

  const candidateName = (c) => {
    const tns = TENSION_ORDER.filter(iv => c.leftover.includes(iv)).map(iv => TENSION_LABELS[iv] || `+${iv}`);
    const tStr = tns.length ? `(${tns.join(',')})` : '';
    return `${NOTE_NAMES[c.root]} ${c.core.name}${tStr}`;
  };

  const buildResult = (winner, namePCs, effLowestPC, slashBassPC, alternates, poly, suggestedBassPCs) => {
    const { root, core, leftover } = winner;
    const tensions = TENSION_ORDER
      .filter(iv => leftover.includes(iv))
      .map(iv => ({ interval: iv, label: TENSION_LABELS[iv] || `+${iv}` }));

    const chordTones = [...new Set([...core.intervals.filter(iv => iv !== 7 || namePCs.includes((root+7)%12)), ...leftover])]
      .sort((a,b)=>a-b);
    if (!chordTones.includes(0)) chordTones.unshift(0);

    const lowestRel = (effLowestPC - root + 12) % 12;
    let invIdx = chordTones.indexOf(lowestRel);
    if (invIdx < 0) invIdx = 0;
    const invName = INV_NAMES[invIdx] || `${invIdx}th Inversion`;

    const tensionStr = tensions.length ? `(${tensions.map(t=>t.label).join(',')})` : '';
    let name = `${NOTE_NAMES[root]} ${core.name}${tensionStr}`;
    if (slashBassPC !== null && slashBassPC !== root) name += '/' + NOTE_NAMES[slashBassPC];
    const detail = `Root: ${NOTE_NAMES[root]} · ${core.name}${tensionStr} · ${invName}`;

    const cleanAlternates = [...new Set(alternates)].filter(n => n && n !== name);

    return {
      type: 'chord',
      name,
      detail,
      poly,
      alternates: cleanAlternates,
      suggestedBassPCs: [...suggestedBassPCs].sort((a,b)=>a-b),
      destinations: getDestinations(root, core, tensions),
      root, core, tensions, chordTones,
      invIdx, invName,
      education: buildEducation(core, tensions)
    };
  };

  // Suggested bass notes for the UI: roots of any tied upper readings, plus
  // (for major/maj7 chords) the classic "I over IV" and relative-minor bass
  // notes, (for minor triads) the half-diminished bass, and (for 6th chords)
  // the bass a 4th above the root that completes a full stack of thirds.
  const suggestForUpper = (primary, tiedRoots) => {
    const suggested = new Set(tiedRoots);
    const tensionCount = primary.leftover.length;
    if (primary.core.key === 'major' || primary.core.key === 'maj7') {
      if (tensionCount === 0) suggested.add((primary.root + 5) % 12); // IV bass (I/IV)
      suggested.add((primary.root + 9) % 12); // relative minor bass
    } else if (primary.core.key === 'minor' && tensionCount === 0) {
      suggested.add((primary.root + 9) % 12); // bass a minor 3rd below root -> half-diminished reading
    } else if ((primary.core.key === 'maj6' || primary.core.key === 'min6') && tensionCount === 0) {
      suggested.add((primary.root + 5) % 12); // added 6th becomes this bass's 3rd -> complete maj9/dom9 stack
    }
    return suggested;
  };

  // ── No bass selected: single-pool detection with ambiguity ties ──
  if (!hasBass) {
    const cands = findChordCandidates(uniquePCs);
    if (cands.length === 0) {
      return { type: 'unmatched', name: uniquePCs.map(pc => NOTE_NAMES[pc]).join(', '), detail: 'No standard chord match' };
    }
    // Some note sets are genuinely ambiguous (e.g. {C,D,G} = C Sus2 or
    // G Sus4): every reading that ties for the best score becomes an
    // alternate so the player learns about the other interpretation(s).
    const maxScore = Math.max(...cands.map(c => c.score));
    const top = cands.filter(c => c.score === maxScore);
    const best = top[0];
    const alternates = top.filter(c => c !== best).map(candidateName);
    return buildResult(best, uniquePCs, lowestPC, null, alternates,
      '', suggestForUpper(best, top.map(c => c.root)));
  }

  // ── §9.2 bass-aware naming contest ──
  const fullCands = findChordCandidates(fullPCs);
  const upperCands = uniquePCs.length >= 3 ? findChordCandidates(uniquePCs) : [];

  if (fullCands.length === 0 && upperCands.length === 0) {
    return { type: 'unmatched', name: fullPCs.map(pc => NOTE_NAMES[pc]).join(', '), detail: 'No standard chord match' };
  }

  // Cleanliness ranking, most important first: a complete gapless stack of
  // thirds over the FULL sounding set (bass included) beats a gappy voicing;
  // fewer tensions beat more; a complete quality (5th present) beats an
  // omitted-5th match; a larger core quality accounts for more of the notes.
  const cleanliness = (c) => [
    isTertianStack(fullPCs.map(pc => (pc - c.root + 12) % 12)) ? 1 : 0,
    -c.leftover.length,
    c.omittedFifth ? 0 : 1,
    c.core.intervals.length,
    c.score
  ];
  const cleaner = (a, b) => {
    const ta = cleanliness(a), tb = cleanliness(b);
    for (let i = 0; i < ta.length; i++) if (ta[i] !== tb[i]) return ta[i] > tb[i] ? a : b;
    return null; // tie
  };
  const bestOf = (cands) => cands.reduce((best, c) => best === null ? c : (cleaner(best, c) || best), null);

  // Candidate A: rooted at the bass note, over the full pitch-class set.
  const candA = bestOf(fullCands.filter(c => c.root === bassPC));
  // Candidate C: the bass treated as a chord tone of a chord rooted
  // elsewhere (covers e.g. C-E-G over an E or G bass, or C7 over its own 7th).
  const candC = bestOf(fullCands.filter(c => c.root !== bassPC));
  // Candidate B: the upper structure named on its own + "/bass" suffix.
  // Selected by the classic score so ambiguity ties resolve as they always have.
  let candB = null, topUpper = [];
  if (upperCands.length) {
    const upperMax = Math.max(...upperCands.map(c => c.score));
    topUpper = upperCands.filter(c => c.score === upperMax);
    candB = topUpper[0];
  }

  // Run the contest. Tiebreak order per §9.2: bass-rooted (A) wins ties;
  // a full-set reading (C) beats the ignore-the-bass reading (B).
  let winner = null;
  for (const cand of [candA, candC, candB]) {
    if (!cand) continue;
    if (winner === null) { winner = cand; continue; }
    const w = cleaner(winner, cand);
    if (w === cand) winner = cand;
    // tie (null) keeps the earlier candidate: A over C over B
  }

  const bassName = NOTE_NAMES[bassPC];
  const alternates = [];
  let poly = '';

  // Upper-structure ambiguity alternates keep working under a bass: the
  // tied readings are shown with the slash so they stay accurate.
  if (candB) {
    topUpper.filter(c => c !== candB).forEach(c => {
      alternates.push(c.root === bassPC ? candidateName(c) : `${candidateName(c)}/${bassName}`);
    });
  }

  const winnerIsFull = winner === candA || winner === candC;

  if (winner === candA && candB) {
    // The bass-rooted reading won: demote the familiar upper reading to a
    // slash-chord alternate and explain the relationship in plain language.
    const origName = candidateName(candB);
    const winnerName = candidateName(winner);
    const diff = (candB.root - bassPC + 12) % 12;
    const uKey = candB.core.key;
    let relationship, framing;
    if ((uKey === 'major' || uKey === 'maj7') && diff === 3) {
      relationship = `since ${bassName} is the relative minor of ${NOTE_NAMES[candB.root]}`;
      framing = `this also functions as ${winnerName} in its own right`;
    } else if (uKey === 'minor' && diff === 3) {
      relationship = `since ${bassName} sits a minor 3rd below ${NOTE_NAMES[candB.root]}`;
      framing = `this also functions as ${winnerName} in its own right`;
    } else if ((uKey === 'maj6' || uKey === 'min6') && diff === 7) {
      relationship = `since the added 6th (${NOTE_NAMES[(candB.root + 9) % 12]}) becomes ${bassName}'s 3rd, ` +
        `completing a full stack of thirds from ${bassName}`;
      framing = `${winnerName} is the cleaner name here`;
    } else {
      relationship = `building the chord up from ${bassName} makes the cleaner stack`;
      framing = `${winnerName} is the stronger name here`;
    }
    poly = `Same notes as ${origName}, with ${bassName} in the bass: ${relationship}, ${framing}.`;
    alternates.unshift(`${origName}/${bassName}`);
  } else if (winner === candB) {
    // Upper reading + slash bass won. Keep the classic I-over-IV framing.
    if (winner.core.key === 'major' && winner.leftover.length === 0 &&
        (winner.root - bassPC + 12) % 12 === 7) {
      poly = `Same notes as ${NOTE_NAMES[winner.root]} major, with ${bassName} in the bass: ` +
             `think of this as the I chord over a IV bass (${bassName}maj9).`;
    }
    if (candA) alternates.push(candidateName(candA));
  } else if (winner === candC) {
    if (candA) alternates.push(candidateName(candA));
  }

  const suggestedBassPCs = candB
    ? suggestForUpper(candB, topUpper.map(c => c.root))
    : new Set([winner.root]);

  const result = buildResult(
    winner,
    winnerIsFull ? fullPCs : uniquePCs,
    winnerIsFull ? bassPC : lowestPC,
    bassPC,
    alternates,
    poly,
    suggestedBassPCs
  );

  // When the bass turned out to be a chord tone of the winning reading,
  // say so in plain language (e.g. C Dominant 7/B♭ = 3rd inversion).
  if (winner === candC && !result.poly && result.invIdx > 0) {
    result.poly = `The bass note ${bassName} is part of the chord itself: same chord, standing on its ${result.invName.toLowerCase()}.`;
  }

  return result;
}

/* Live-binding registry: everything the admin tool needs to rebuild this file
   and everything the Node test battery imports. Function declarations are
   serialized via toString(); data via JSON; CORE_QUALITIES/TENSION_FLAVORS
   via the admin's pretty serializers. */
function engineExports() {
  return {
    NOTE_NAMES, WHITE_PCS, BLACK_PCS, INTERVAL_NAMES,
    TENSION_LABELS, TENSION_ORDER, TENSION_FLAVORS, CORE_QUALITIES, INV_NAMES,
    MAJOR_SCALE_STEPS, ROMAN_NUMERALS,
    setsEqual, buildEducation, getDestinations, getRomanNumeral,
    isTertianStack, findChordCandidates, detectChord,
    ENGINE_MANIFEST, engineExports
  };
}

const ENGINE_MANIFEST = [
  { name: '(file header)', kind: 'raw',
    source: '/* Chord Compass — shared chord detection engine & content data.\n   Part of Play Well Lab (Thomas Music Studio).\n   Used by chord-compass.html, circle-of-fifths.html and chord-compass-admin.html.\n   Edit CORE_QUALITIES / TENSION_FLAVORS via the admin tool, or directly here.\n\n   NOTE FOR EDITORS: the admin tool rebuilds this whole file on save from the\n   live, loaded engine (see ENGINE_MANIFEST at the bottom). Function bodies and\n   their inner comments survive a save; comments BETWEEN declarations live in\n   the manifest\'s `comment` fields. If you add a new top-level declaration,\n   add it to ENGINE_MANIFEST and engineExports() or admin saves will drop it. */' },
  { name: 'NOTE_NAMES', kind: 'data',
    comment: '// Conventional lead-sheet spellings: Db/Eb/Ab/Bb (flats) read more naturally\n// than C#/D#/G#/A# for chord roots; F# is kept since F# major/minor chords\n// are at least as common as Gb in the styles taught here.' },
  { name: 'WHITE_PCS', kind: 'data', comment: '' },
  { name: 'BLACK_PCS', kind: 'data', comment: '' },
  { name: 'INTERVAL_NAMES', kind: 'data', comment: '// 2-note interval names (dyads)' },
  { name: 'TENSION_LABELS', kind: 'data',
    comment: '// Leftover-interval -> tension label (relative to root, after core tones removed)' },
  { name: 'TENSION_ORDER', kind: 'data',
    comment: '// Display order for stacking multiple tensions in a chord name' },
  { name: 'TENSION_FLAVORS', kind: 'editable',
    comment: '// Felt-experience flavor text for each tension, used to extend the education card' },
  { name: 'CORE_QUALITIES', kind: 'editable',
    comment: '/* Core chord qualities. `intervals` = full interval set from root (always includes 0).\n   The perfect 5th (interval 7), if present in `intervals`, is treated as OMITTABLE —\n   a chord still counts as a match if every OTHER interval is present, even if the\n   5th itself is missing from the played notes. This matches how musicians actually\n   voice extended/altered chords (the 5th is the first thing left out).\n   Order matters for tie-breaking when two qualities match equally well. */' },
  { name: 'INV_NAMES', kind: 'data', comment: '' },
  { name: 'setsEqual', kind: 'function', comment: '' },
  { name: 'buildEducation', kind: 'function',
    comment: '/* Build the dual-language education content for a detected chord. */' },
  { name: 'getDestinations', kind: 'function',
    comment: '/* Suggest 1-2 likely "next chord" destinations for the given chord, based on\n   circle-of-fifths root motion (down a perfect 5th = (root+5)%12), with\n   plain-language context referencing the 251 (ii-V-I) and 736 (vii°-iii-vi,\n   part of the same descending-fifths chain) progressions. */' },
  { name: 'MAJOR_SCALE_STEPS', kind: 'data',
    comment: '// Roman-numeral function of a chord\'s root within a chosen major key, e.g.\n// a D minor chord in the key of C is "ii". Returns null if the root isn\'t\n// one of the 7 diatonic scale degrees of that key.' },
  { name: 'ROMAN_NUMERALS', kind: 'data', comment: '' },
  { name: 'getRomanNumeral', kind: 'function', comment: '' },
  { name: 'isTertianStack', kind: 'function', comment: '' },
  { name: 'findChordCandidates', kind: 'function', comment: '' },
  { name: 'detectChord', kind: 'function',
    comment: '/**\n * Detect a chord from a set of selected pitch classes.\n * Bass-aware naming follows the §9.2 "best-match naming contest" in\n * prd-chord-finder.md; see the function body for details.\n * @param {number[]} uniquePCs - sorted unique pitch classes (0-11) of selected notes\n * @param {number} lowestPC - pitch class of the lowest-sounding selected note (for inversion naming)\n * @param {number|null} bassPC - separately-selected bass note pitch class, or null\n * @returns {object} result with name, detail, poly, root, core, tensions, chordTones, education\n */' },
  { name: 'engineExports', kind: 'function',
    comment: '/* Live-binding registry: everything the admin tool needs to rebuild this file\n   and everything the Node test battery imports. */' },
  { name: 'ENGINE_MANIFEST', kind: 'manifest', comment: '' },
  { name: '(node exports)', kind: 'raw',
    source: "/* Node (test battery) export; browsers ignore this block. */\nif (typeof module !== 'undefined' && module.exports) {\n  module.exports = engineExports();\n}" }
];

/* Node (test battery) export; browsers ignore this block. */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = engineExports();
}
