/* Journey — shared streak + certification store for Play Well Lab.
   Part of Play Well Lab (Thomas Music Studio). Implements PRD OPUS-33
   Practice Engagement Layer v2, section 5, Phase P1 (approved 2026-09-12).

   ARCHITECTURE LAW (PRD section 5): journey.js is a TOOL-SIDE store, not an
   engine. Engines (chord-engine.js, etc.) never touch localStorage and never
   import this file. Each Lab app calls Journey.* itself, in response to its
   own engine's events (e.g. chord-compass.html calls recordChordAttempt when
   its own detectChord() confirms a correct, timed find). This file must never
   import or call into an engine.

   NORTH STAR LAW (v2 section 2, "certifications never regress"): once a chord
   or pattern is certified/passed, nothing in this file may un-certify it.
   There is deliberately no removeCertification() / failPattern() function.

   Storage: every key lives under the prefix pwl.v1.journey.* in localStorage,
   scoped to whichever origin serves the Lab apps (github.io) — the same
   storage every app on that origin shares, by design (PRD: "15 minutes in
   ANY Lab app keeps the streak").

   Run tests from a terminal: node tests/journey.tests.js
*/

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.Journey = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PREFIX = 'pwl.v1.journey.';
  const KEYS = {
    streak: PREFIX + 'streak',
    chords: PREFIX + 'certifiedChords',
    patterns: PREFIX + 'passedPatterns',
    studentCode: PREFIX + 'studentCode'
  };

  // Certification bar (PRD section 2, Ben-approved 2026-09-12): find and play
  // the chord in under 5 seconds, correctly, 3 times, on 2 different days.
  const CERT_MAX_MS = 5000;
  const CERT_MIN_REPS = 3;
  const CERT_MIN_DAYS = 2;

  // A pluggable clock and store so tests do not depend on real wall-clock time
  // or a real browser localStorage. Browsers get the real ones by default.
  let _now = () => Date.now();
  let _store = makeMemoryStore();

  function hasRealLocalStorage() {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch (e) {
      return false;
    }
  }

  function makeMemoryStore() {
    const data = Object.create(null);
    return {
      getItem: k => (k in data ? data[k] : null),
      setItem: (k, v) => { data[k] = String(v); },
      removeItem: k => { delete data[k]; }
    };
  }

  if (hasRealLocalStorage()) {
    _store = localStorage;
  }

  function _read(key, fallback) {
    const raw = _store.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function _write(key, value) {
    _store.setItem(key, JSON.stringify(value));
  }

  function _todayStamp() {
    // Calendar-day granularity, local time, e.g. "2026-09-12" — not a full
    // timestamp, since "two different days" (the cert bar) means calendar
    // days, not any-24-hours.
    const d = new Date(_now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function _daysBetween(dateA, dateB) {
    const a = new Date(dateA + 'T00:00:00');
    const b = new Date(dateB + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  }

  // ── Streak (PRD section 3: no-punishment, 15 min/day, any app) ──────────

  function _defaultStreak() {
    return { days: 0, lastActiveDate: null, minutesToday: 0 };
  }

  function getStreakState() {
    const s = _read(KEYS.streak, _defaultStreak());
    const today = _todayStamp();
    // A read never mutates storage, but it must report an honest picture: if
    // the stored day isn't today, today's minutes haven't started yet.
    if (s.lastActiveDate !== today) {
      return { days: s.days, lastActiveDate: s.lastActiveDate, minutesToday: 0 };
    }
    return { ...s };
  }

  /** Record practice minutes in the calling app. Call this once per session
   * (or incrementally); the streak advances the first time any day crosses
   * zero minutes. Missing a day never subtracts — it simply does not add,
   * and the next active day starts a new streak from 1 (Law 5: nothing is
   * ever lost, but a genuine gap is not silently bridged either). */
  function recordMinutes(minutes) {
    if (typeof minutes !== 'number' || !(minutes > 0)) return getStreakState();
    const s = _read(KEYS.streak, _defaultStreak());
    const today = _todayStamp();

    if (s.lastActiveDate === today) {
      s.minutesToday += minutes;
    } else if (s.lastActiveDate === null) {
      s.days = 1;
      s.minutesToday = minutes;
      s.lastActiveDate = today;
    } else {
      const gap = _daysBetween(s.lastActiveDate, today);
      s.days = gap === 1 ? s.days + 1 : 1; // consecutive day extends; any gap restarts, never below 1
      s.minutesToday = minutes;
      s.lastActiveDate = today;
    }
    _write(KEYS.streak, s);
    return getStreakState();
  }

  // ── Chord certifications (PRD section 2: Chord Compass is the certifier) ─

  function _defaultChordRecord() {
    return { reps: [], certifiedDate: null };
  }

  function _allChordRecords() {
    return _read(KEYS.chords, {});
  }

  /** Record one attempt at finding+playing a chord. `timeMs` is how long the
   * find took; `correct` is whether it was the right chord. Only a correct,
   * under-the-bar attempt counts as a rep. Certification fires the moment
   * 3 qualifying reps exist across at least 2 distinct calendar days, and
   * NEVER un-fires afterward (Law 5) even if later attempts are slow/wrong. */
  function recordChordAttempt(chordId, attempt) {
    if (!chordId) throw new Error('recordChordAttempt requires a chordId');
    const timeMs = attempt && attempt.timeMs;
    const correct = !!(attempt && attempt.correct);
    const all = _allChordRecords();
    const rec = all[chordId] || _defaultChordRecord();

    if (correct && typeof timeMs === 'number' && timeMs <= CERT_MAX_MS) {
      rec.reps.push({ date: _todayStamp(), timeMs });
    }

    if (!rec.certifiedDate) {
      const distinctDays = new Set(rec.reps.map(r => r.date));
      if (rec.reps.length >= CERT_MIN_REPS && distinctDays.size >= CERT_MIN_DAYS) {
        rec.certifiedDate = _todayStamp();
      }
    }

    all[chordId] = rec;
    _write(KEYS.chords, all);
    return isChordCertified(chordId);
  }

  function isChordCertified(chordId) {
    const rec = _allChordRecords()[chordId];
    return !!(rec && rec.certifiedDate);
  }

  function getCertifiedChords() {
    const all = _allChordRecords();
    return Object.keys(all).filter(id => all[id].certifiedDate);
  }

  function getChordProgress(chordId) {
    const rec = _allChordRecords()[chordId] || _defaultChordRecord();
    const distinctDays = new Set(rec.reps.map(r => r.date)).size;
    return {
      reps: rec.reps.length,
      distinctDays,
      certified: !!rec.certifiedDate,
      repsNeeded: Math.max(0, CERT_MIN_REPS - rec.reps.length),
      daysNeeded: Math.max(0, CERT_MIN_DAYS - distinctDays)
    };
  }

  // ── Rhythm/pattern passes (PRD: "You earned Backbeat III") ──────────────

  /** Mark a pattern (e.g. a Rhythm Track pattern id) as passed. Idempotent
   * and one-directional — a pass is permanent (Law 5). */
  function passPattern(patternId) {
    if (!patternId) throw new Error('passPattern requires a patternId');
    const passed = _read(KEYS.patterns, []);
    if (!passed.includes(patternId)) {
      passed.push(patternId);
      _write(KEYS.patterns, passed);
    }
    return true;
  }

  function isPatternPassed(patternId) {
    return _read(KEYS.patterns, []).includes(patternId);
  }

  function getPassedPatterns() {
    return _read(KEYS.patterns, []).slice();
  }

  // ── Student code (freemium gate, PRD section 4) ─────────────────────────

  function setStudentCode(code) {
    _write(KEYS.studentCode, code || null);
  }

  function hasStudentCode() {
    return !!_read(KEYS.studentCode, null);
  }

  // ── Test/debug seams — never used by app code ───────────────────────────

  function _setClock(fn) { _now = fn; }
  function _setStore(store) { _store = store; }
  function _resetAll() {
    [KEYS.streak, KEYS.chords, KEYS.patterns, KEYS.studentCode].forEach(k => _store.removeItem(k));
  }

  return {
    KEYS,
    CERT_MAX_MS, CERT_MIN_REPS, CERT_MIN_DAYS,
    recordMinutes, getStreakState,
    recordChordAttempt, isChordCertified, getCertifiedChords, getChordProgress,
    passPattern, isPatternPassed, getPassedPatterns,
    setStudentCode, hasStudentCode,
    _setClock, _setStore, _resetAll
  };
});
