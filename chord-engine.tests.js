/* Chord Compass engine test battery.
   The §9.2 verification table (prd-chord-finder.md) plus regression cases for
   every behavior that predates the bass-aware naming contest.

   Run from a terminal:      node ../engine-tests.js
   Used by the admin tool:   runEngineTests(env) before every save (round-trip
                             guard), where env = engineExports() of the
                             rebuilt source. */

// Pitch classes: C=0 D♭=1 D=2 E♭=3 E=4 F=5 F♯=6 G=7 A♭=8 A=9 B♭=10 B=11
const ENGINE_TESTS = [
  // ── §9.2 verification table (the acceptance test — all four must pass) ──
  { label: '§9.2: C-E-G, no bass -> C Major',
    upper: [0,4,7], lowest: 0, bass: null, expectName: 'C Major' },
  { label: '§9.2: C-E-G / F bass -> C/F (upper reading wins)',
    upper: [0,4,7], lowest: 0, bass: 5, expectName: 'C Major/F',
    expectPolyIncludes: 'I chord over a IV bass' },
  { label: '§9.2: F-G-C, no bass -> sus ambiguity preserved',
    upper: [0,5,7], lowest: 5, bass: null, expectNameOneOf: ['C Sus4', 'F Sus2'],
    expectAlternateIncludes: 'Sus' },
  { label: '§9.2: C-E-G-B♭ / F bass -> C7/F (authoritative 4th case)',
    upper: [0,4,7,10], lowest: 0, bass: 5, expectName: 'C Dominant 7/F' },

  // ── Pre-contest behaviors that must hold as contest outcomes ──
  { label: 'relative-minor swap: Cmaj7 / A bass -> A Minor 7(9)',
    upper: [0,4,7,11], lowest: 0, bass: 9, expectName: 'A Minor 7(9)',
    expectAlternateIncludes: 'C Major 7/A' },
  { label: 'relative-minor swap: C major / A bass -> A Minor 7',
    upper: [0,4,7], lowest: 0, bass: 9, expectName: 'A Minor 7',
    expectAlternateIncludes: 'C Major/A' },
  { label: 'half-diminished swap: D minor / B bass -> B Minor 7♭5',
    upper: [2,5,9], lowest: 2, bass: 11, expectName: 'B Minor 7♭5',
    expectAlternateIncludes: 'D Minor/B' },
  { label: 'maj6 complete-stack: C6 / F bass -> F Major 7(9)',
    upper: [0,4,7,9], lowest: 0, bass: 5, expectName: 'F Major 7(9)',
    expectAlternateIncludes: 'C Major 6/F' },
  { label: 'min6 complete-stack: Cm6 / F bass -> F Dominant 7(9)',
    upper: [0,3,7,9], lowest: 0, bass: 5, expectName: 'F Dominant 7(9)' },
  { label: 'bass picks a tied reading: {C,D,G} / G bass -> G Sus4',
    upper: [0,2,7], lowest: 0, bass: 7, expectName: 'G Sus4',
    expectAlternateIncludes: 'C Sus2' },
  { label: 'ambiguity, no bass: {C,D,G} -> C Sus2 with G Sus4 alternate',
    upper: [0,2,7], lowest: 0, bass: null, expectName: 'C Sus2',
    expectAlternateIncludes: 'G Sus4' },
  { label: 'plain slash: C major / G bass -> C Major/G',
    upper: [0,4,7], lowest: 0, bass: 7, expectName: 'C Major/G' },
  { label: 'plain slash: C major / E bass -> C Major/E',
    upper: [0,4,7], lowest: 0, bass: 4, expectName: 'C Major/E' },
  { label: 'plain slash: C major / D bass -> C Major/D',
    upper: [0,4,7], lowest: 0, bass: 2, expectName: 'C Major/D' },
  { label: 'minor over its 3rd: A-C-E / C bass -> A Minor/C',
    upper: [9,0,4].sort((a,b)=>a-b), lowest: 9, bass: 0, expectName: 'A Minor/C' },

  // ── distinctCount rule ──
  { label: 'distinctCount: 2 upper + different bass = 3-note set, not an interval (C,E / G bass)',
    upper: [0,4], lowest: 0, bass: 7, expectName: 'C Major/G', expectType: 'chord' },
  { label: 'distinctCount: plain dyad stays an interval (C,E)',
    upper: [0,4], lowest: 0, bass: null, expectType: 'interval', expectDetail: 'Major 3rd' },
  { label: 'distinctCount: 1 upper + different bass = interval (C / F bass)',
    upper: [0], lowest: 0, bass: 5, expectType: 'interval', expectDetail: 'Perfect 4th' },
  { label: 'distinctCount: bass doubles an upper note, dyad stays an interval (C,E / C bass)',
    upper: [0,4], lowest: 0, bass: 0, expectType: 'interval', expectDetail: 'Major 3rd' },

  // ── Chord-tone bass = inversion, not a re-rooting ──
  { label: 'bass is the chord 7th: C7 / B♭ bass -> C Dominant 7/B♭, 3rd inversion',
    upper: [0,4,7,10], lowest: 0, bass: 10, expectName: 'C Dominant 7/B♭',
    expectDetailIncludes: '3rd Inversion' },

  // ── Core detection regression (no bass) ──
  { label: 'dominant 7: C-E-G-B♭ -> C Dominant 7',
    upper: [0,4,7,10], lowest: 0, bass: null, expectName: 'C Dominant 7' },
  { label: 'Hendrix chord: C-E♭-E-B♭ (no 5th) -> C Dominant 7(♯9)',
    upper: [0,3,4,10], lowest: 0, bass: null, expectName: 'C Dominant 7(♯9)' },
  { label: '7-3-6 "7": B-D-F-A -> D Minor 6 / B Minor 7♭5 tie (legacy order)',
    upper: [2,5,9,11].sort((a,b)=>a-b), lowest: 11, bass: null,
    expectName: 'D Minor 6', expectAlternateIncludes: 'B Minor 7♭5' },
  { label: '7-3-6 "3": E-G♯-C-D-G -> E Dominant 7♯5(♯9)',
    upper: [0,2,4,7,8], lowest: 4, bass: null, expectName: 'E Dominant 7♯5(♯9)' },
  { label: '7-3-6 "6": A-C-E-G -> C Major 6 / A Minor 7 tie (legacy order)',
    upper: [0,4,7,9].sort((a,b)=>a-b), lowest: 9, bass: null,
    expectName: 'C Major 6', expectAlternateIncludes: 'A Minor 7' },
  { label: 'complete triad beats omitted-5th bigger chord: F♯-G♯-C♯ -> a complete Sus reading (legacy tie order)',
    upper: [1,6,8], lowest: 6, bass: null,
    expectName: 'D♭ Sus4', expectAlternateIncludes: 'F♯ Sus2' },
  { label: 'diminished 7: C-E♭-G♭-A -> C Diminished 7',
    upper: [0,3,6,9], lowest: 0, bass: null, expectName: 'C Diminished 7' },
  { label: 'augmented: C-E-G♯ -> C Augmented',
    upper: [0,4,8], lowest: 0, bass: null, expectName: 'C Augmented' },

  // ── Non-chord paths ──
  { label: 'empty selection', upper: [], lowest: -1, bass: null, expectType: 'empty' },
  { label: 'single note', upper: [7], lowest: 7, bass: null, expectType: 'single', expectName: 'G' },
  // Note: with omittable-5th sus qualities, every 3+ note set matches SOME
  // quality, so type 'unmatched' is defensive-only (reachable if qualities
  // are deleted via the admin tool). A cluster resolves to a sus reading:
  { label: 'chromatic cluster resolves to a sus reading, not an error',
    upper: [0,1,2], lowest: 0, bass: null, expectType: 'chord' },

  // ── Result-shape checks the UI depends on ──
  { label: 'education card follows the winner (A Minor 7(9) explains min7, not maj7)',
    upper: [0,4,7,11], lowest: 0, bass: 9, expectEducationPlain: 'Mellow Chord' },
  { label: 'suggested bass notes still offered for a plain major',
    upper: [0,4,7], lowest: 0, bass: null, expectSuggestedBassIncludes: [5, 9] },
  { label: 'destinations present for a dominant chord',
    upper: [7,11,2,5].sort((a,b)=>a-b), lowest: 7, bass: null, expectName: 'G Dominant 7',
    expectDestinationIncludes: 'C Major 7' },
];

function runEngineTests(env) {
  const failures = [];
  let passed = 0;

  for (const t of ENGINE_TESTS) {
    const r = env.detectChord(t.upper, t.lowest, t.bass);
    const problems = [];

    if (t.expectType && r.type !== t.expectType) {
      problems.push(`type: expected "${t.expectType}", got "${r.type}"`);
    }
    if (t.expectName && r.name !== t.expectName) {
      problems.push(`name: expected "${t.expectName}", got "${r.name}"`);
    }
    if (t.expectNameOneOf && !t.expectNameOneOf.includes(r.name)) {
      problems.push(`name: expected one of ${JSON.stringify(t.expectNameOneOf)}, got "${r.name}"`);
    }
    if (t.expectDetail && r.detail !== t.expectDetail) {
      problems.push(`detail: expected "${t.expectDetail}", got "${r.detail}"`);
    }
    if (t.expectDetailIncludes && !(r.detail || '').includes(t.expectDetailIncludes)) {
      problems.push(`detail: expected to include "${t.expectDetailIncludes}", got "${r.detail}"`);
    }
    if (t.expectPolyIncludes && !(r.poly || '').includes(t.expectPolyIncludes)) {
      problems.push(`poly: expected to include "${t.expectPolyIncludes}", got "${r.poly}"`);
    }
    if (t.expectAlternateIncludes) {
      const alts = (r.alternates || []).join(' | ');
      if (!alts.includes(t.expectAlternateIncludes)) {
        problems.push(`alternates: expected to include "${t.expectAlternateIncludes}", got [${alts}]`);
      }
    }
    if (t.expectEducationPlain && (!r.education || r.education.plain !== t.expectEducationPlain)) {
      problems.push(`education.plain: expected "${t.expectEducationPlain}", got "${r.education && r.education.plain}"`);
    }
    if (t.expectSuggestedBassIncludes) {
      for (const pc of t.expectSuggestedBassIncludes) {
        if (!(r.suggestedBassPCs || []).includes(pc)) {
          problems.push(`suggestedBassPCs: expected to include ${pc}, got [${r.suggestedBassPCs}]`);
        }
      }
    }
    if (t.expectDestinationIncludes) {
      const names = (r.destinations || []).map(d => d.name).join(' | ');
      if (!names.includes(t.expectDestinationIncludes)) {
        problems.push(`destinations: expected to include "${t.expectDestinationIncludes}", got [${names}]`);
      }
    }

    if (problems.length) failures.push({ label: t.label, problems });
    else passed++;
  }

  return { passed, failed: failures.length, total: ENGINE_TESTS.length, failures };
}

function run(environments) {
  return { name: 'chord-engine', ...runEngineTests(environments.chord) };
}

/* Browser use (admin round-trip guard) gets ENGINE_TESTS/runEngineTests as
   globals via a plain <script> tag. Node runs the battery directly: */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { name: 'chord-engine', ENGINE_TESTS, runEngineTests, run };
}
