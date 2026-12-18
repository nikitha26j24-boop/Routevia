import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(import.meta.dirname, '..');

function loadTsModule(relPath, customMocks = {}) {
  const fullPath = path.join(rootDir, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (specifier in customMocks) {
      return customMocks[specifier];
    }
    if (specifier.startsWith('.')) {
      const resolved = path.resolve(path.dirname(fullPath), specifier);
      if (fs.existsSync(resolved)) {
        return require(resolved);
      }
      if (fs.existsSync(`${resolved}.json`)) {
        return JSON.parse(fs.readFileSync(`${resolved}.json`, 'utf8'));
      }
    }
    return require(specifier);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`
  );
  fn.runInThisContext()(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

test('offline dataset includes all 6 required historic trade routes with complete metadata', () => {
  const routesJsonPath = path.join(rootDir, 'src', 'data', 'routes.json');
  const routes = JSON.parse(fs.readFileSync(routesJsonPath, 'utf8'));

  assert.equal(routes.length, 6);

  const expectedNames = [
    'The Silk Road',
    'The Spice Route',
    'The Incense Route',
    'Trans-Saharan Trade Route',
    'The Amber Road',
    'The Royal Road',
  ];
  assert.deepEqual(
    routes.map((r) => r.name),
    expectedNames
  );

  for (const route of routes) {
    assert.ok(route.id && typeof route.id === 'string');
    assert.ok(route.era && typeof route.era === 'string');
    assert.ok(['Land', 'Maritime', 'Both'].includes(route.type));
    assert.ok(Array.isArray(route.regions) && route.regions.length >= 1);
    assert.ok(Array.isArray(route.keyGoodsTraded) && route.keyGoodsTraded.length >= 5);
    assert.ok(route.culturalImpact && route.culturalImpact.length > 40);
    assert.ok(Array.isArray(route.challenges) && route.challenges.length >= 3);
    assert.ok(Array.isArray(route.famousStops) && route.famousStops.length >= 5);
    assert.ok(route.distanceApprox && typeof route.distanceApprox === 'string');
    assert.ok(Array.isArray(route.quickQuiz) && route.quickQuiz.length === 2);

    for (const q of route.quickQuiz) {
      assert.ok(q.question.length > 10);
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      assert.ok(q.explanation.length > 10);
    }
  }
});

test('filterRoutes filters by route type, region, and search query accurately', () => {
  const { TRADE_ROUTES, filterRoutes } = loadTsModule('src/data/routes.ts');

  assert.equal(filterRoutes(TRADE_ROUTES, '', 'All').length, 6);

  const landRoutes = filterRoutes(TRADE_ROUTES, '', 'Land');
  assert.equal(landRoutes.length, 5); // Silk Road (Both) + 4 Land routes
  assert.ok(landRoutes.some((r) => r.id === 'silk-road'));

  const maritimeRoutes = filterRoutes(TRADE_ROUTES, '', 'Maritime');
  assert.equal(maritimeRoutes.length, 2); // Silk Road (Both) + Spice Route
  assert.deepEqual(
    maritimeRoutes.map((r) => r.id),
    ['silk-road', 'spice-route']
  );

  const africaRoutes = filterRoutes(TRADE_ROUTES, '', 'Africa');
  assert.deepEqual(
    africaRoutes.map((r) => r.id),
    ['spice-route', 'incense-route', 'trans-saharan-route']
  );

  const frankincenseMatches = filterRoutes(TRADE_ROUTES, 'frankincense', 'All');
  assert.deepEqual(
    frankincenseMatches.map((r) => r.id),
    ['incense-route']
  );

  const stopMatches = filterRoutes(TRADE_ROUTES, 'timbuktu', 'Europe');
  assert.equal(stopMatches.length, 0);
});

test('learningLogStorage handles saving routes, notes, completion, comparisons, and AsyncStorage persistence', async () => {
  const memStore = new Map();
  const mockAsyncStorage = {
    async getItem(key) {
      return memStore.has(key) ? memStore.get(key) : null;
    },
    async setItem(key, val) {
      memStore.set(key, val);
    },
  };

  const storage = loadTsModule('src/storage/learningLogStorage.ts', {
    '@react-native-async-storage/async-storage': mockAsyncStorage,
  });

  let state = await storage.loadLearningLog();
  assert.deepEqual(state, storage.EMPTY_LEARNING_LOG);

  state = storage.upsertSavedRoute(state, 'silk-road', {
    notes: 'Key stops: Chang-an to Samarkand',
    completed: true,
    quizScore: 2,
    quizTotal: 2,
  });
  state = storage.addSavedComparison(state, 'silk-road', 'spice-route', 'Overland vs monsoon sea lanes');

  await storage.persistLearningLog(state);
  const reloaded = await storage.loadLearningLog();

  assert.equal(reloaded.savedRoutes['silk-road'].completed, true);
  assert.equal(reloaded.savedRoutes['silk-road'].quizScore, 2);
  assert.equal(reloaded.savedRoutes['silk-road'].notes, 'Key stops: Chang-an to Samarkand');
  assert.equal(reloaded.savedComparisons.length, 1);
  assert.equal(reloaded.savedComparisons[0].routeAId, 'silk-road');
  assert.equal(reloaded.savedComparisons[0].routeBId, 'spice-route');

  const afterRemove = storage.removeSavedComparison(
    storage.removeSavedRoute(reloaded, 'silk-road'),
    reloaded.savedComparisons[0].id
  );
  assert.deepEqual(afterRemove, storage.EMPTY_LEARNING_LOG);
});
