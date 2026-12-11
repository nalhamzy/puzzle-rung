// Generates the web's daily crown grids with the Logic Grids engine.
//
//   dart run tools/gen-crown.dart [first YYYY-MM-DD] [last YYYY-MM-DD]
//
// Reads the engine straight from the studio checkout (read-only). It never touches the
// app's assets/journey/levels.json, and it uses its own seeds: 910000000000 + yyyymmdd.
// The app's daily grid is generatePuzzle(n: 7, medium, seed: yyyymmdd), so the web grid
// is always a different puzzle. Already generated days are kept as they are (append-only):
// a published grid must never change.
//
// Every grid is re-checked here: exactly one solution (countSolutions), solvable by logic
// alone (gradeByLogic), and different from all 300 Journey levels.
// ignore_for_file: avoid_print
import 'dart:convert';
import 'dart:io';

import 'file:///C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/logicgrids/lib/engine/generator.dart';
import 'file:///C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/logicgrids/lib/engine/logic.dart';
import 'file:///C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/logicgrids/lib/engine/puzzle.dart';
import 'file:///C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/logicgrids/lib/engine/solver.dart';

const levelsPath =
    'C:/Users/PC/Documents/GitHub/IdealIntelligenceMobileApps/apps/logicgrids/assets/journey/levels.json';
const seedBase = 910000000000;

/// Size and difficulty by weekday (DateTime.monday == 1).
const plan = {
  DateTime.monday: (7, Difficulty.easy),
  DateTime.tuesday: (7, Difficulty.medium),
  DateTime.wednesday: (8, Difficulty.medium),
  DateTime.thursday: (8, Difficulty.hard),
  DateTime.friday: (9, Difficulty.medium),
  DateTime.saturday: (9, Difficulty.hard),
  DateTime.sunday: (8, Difficulty.medium),
};

String ymd(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

void main(List<String> args) {
  final first = DateTime.utc(2026, 12, 5);
  final from = args.isNotEmpty ? DateTime.parse('${args[0]}T00:00:00Z') : first;
  final to = args.length > 1 ? DateTime.parse('${args[1]}T00:00:00Z') : DateTime.utc(2027, 12, 31);
  final out = File('data/crown.json');
  final existing = <String, Map<String, Object?>>{};
  if (out.existsSync()) {
    final j = jsonDecode(out.readAsStringSync()) as Map<String, Object?>;
    for (final p in (j['days'] as List).cast<Map<String, Object?>>()) {
      existing[p['date'] as String] = p;
    }
  }
  final journey = <String>{
    for (final l in ((jsonDecode(File(levelsPath).readAsStringSync()) as Map)['levels'] as List))
      (l as Map)['r'] as String,
  };
  final seenRegions = <String>{for (final p in existing.values) p['r'] as String};

  var made = 0;
  for (var d = from; !d.isAfter(to); d = d.add(const Duration(days: 1))) {
    final key = ymd(d);
    if (existing.containsKey(key)) continue;
    final (n, diff) = plan[d.weekday]!;
    final ymdInt = d.year * 10000 + d.month * 100 + d.day;
    final sw = Stopwatch()..start();
    final p = generatePuzzle(n: n, difficulty: diff, seed: seedBase + ymdInt);
    final r = p.regions.join();
    if (countSolutions(n, p.regions) != 1) throw StateError('$key: not unique');
    final level = gradeByLogic(n, p.regions, maxLevel: 3);
    if (level == null) throw StateError('$key: not solvable by logic');
    if (journey.contains(r)) throw StateError('$key: equals a Journey level');
    if (!seenRegions.add(r)) throw StateError('$key: repeats an earlier web grid');
    existing[key] = {
      'date': key,
      'n': n,
      'd': p.difficulty.index, // the difficulty asked for
      'level': level, // hardest technique level actually needed (1-3)
      'seed': seedBase + ymdInt,
      'r': r,
      's': p.solution.join(),
    };
    made++;
    print('$key n=$n ${diff.label} level=$level ${sw.elapsedMilliseconds}ms');
  }
  final days = existing.values.toList()..sort((a, b) => (a['date'] as String).compareTo(b['date'] as String));
  final buf = StringBuffer('{"v":1,"engine":"logicgrids lib/engine (read-only)","seedBase":$seedBase,"days":[\n');
  for (var i = 0; i < days.length; i++) {
    buf.write(jsonEncode(days[i]));
    buf.write(i == days.length - 1 ? '\n' : ',\n');
  }
  buf.write(']}\n');
  out.writeAsStringSync(buf.toString());
  print('made $made, total ${days.length} days (${days.first['date']} .. ${days.last['date']})');
}
