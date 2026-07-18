/* Play Well Lab shared-engine battery aggregator.
   Run from a terminal: node engine-tests.js

   In a browser, tests/chord-engine.tests.js is loaded first so its legacy
   runEngineTests(env) global remains available to Chord Compass Admin. */

function combineEngineTestResults(results) {
  const failures = [];
  let passed = 0;
  let failed = 0;
  let total = 0;

  for (const result of results) {
    passed += result.passed;
    failed += result.failed;
    total += result.total;
    for (const failure of result.failures) {
      failures.push({ module: result.name, ...failure });
    }
  }

  return { passed, failed, total, failures, modules: results };
}

function runSharedEngineTests(environments) {
  if (typeof require === 'undefined') {
    const chord = runEngineTests(environments.chord);
    return combineEngineTestResults([{ name: 'chord-engine', ...chord }]);
  }

  const modules = [
    require('./tests/chord-engine.tests.js'),
    require('./tests/audio-engine.tests.js'),
    require('./tests/input-engine.tests.js'),
    require('./tests/analysis-engine.tests.js')
  ];
  return combineEngineTestResults(modules.map(testModule => testModule.run(environments)));
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { combineEngineTestResults, runSharedEngineTests };
  if (typeof require !== 'undefined' && require.main === module) {
    const environments = {
      chord: require('./chord-engine.js'),
      audio: require('./audio-engine.js'),
      input: require('./input-engine.js'),
      analysis: require('./analysis-engine.js')
    };
    const result = runSharedEngineTests(environments);
    console.log(`Engine tests: ${result.passed}/${result.total} passed`);
    for (const item of result.modules) {
      console.log(`  ${item.name}: ${item.passed}/${item.total} passed`);
    }
    for (const failure of result.failures) {
      console.log(`\nFAIL [${failure.module}]: ${failure.label}`);
      failure.problems.forEach(problem => console.log(`  - ${problem}`));
    }
    process.exit(result.failed ? 1 : 0);
  }
}
