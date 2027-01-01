import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;
import 'package:path_provider/path_provider.dart';

const String kApiBase = 'https://hatoomi.htwma0.workers.dev';

String _s(dynamic v, String fallback) => v == null ? fallback : v.toString();

class HomeSnapshot {
  final String build;
  final String manhajTitle;
  final int manhajStages;
  final String deCourse;
  final bool fromCache;
  final int cachedDocs;

  const HomeSnapshot({
    required this.build,
    required this.manhajTitle,
    required this.manhajStages,
    required this.deCourse,
    required this.fromCache,
    required this.cachedDocs,
  });

  static const empty = HomeSnapshot(
    build: '—',
    manhajTitle: 'المنهج',
    manhajStages: 0,
    deCourse: '—',
    fromCache: true,
    cachedDocs: 0,
  );
}

typedef HomeLoader = Future<HomeSnapshot> Function();

class Api {
  Api._();
  static final Api instance = Api._();

  Future<Directory> _dir() async {
    final base = await getApplicationSupportDirectory();
    final d = Directory('${base.path}/content');
    if (!await d.exists()) await d.create(recursive: true);
    return d;
  }

  Future<Map<String, dynamic>?> _cached(String name) async {
    try {
      final d = await _dir();
      final f = File('${d.path}/$name.json');
      if (!await f.exists()) return null;
      final v = jsonDecode(await f.readAsString());
      return v is Map<String, dynamic> ? v : null;
    } catch (_) {
      return null;
    }
  }

  Future<void> _save(String name, String body) async {
    try {
      final d = await _dir();
      await File('${d.path}/$name.json').writeAsString(body);
    } catch (_) {}
  }

  /// The same documents the web app reads: live first, then the copy on the device.
  Future<Map<String, dynamic>?> doc(String path, String cacheName) async {
    try {
      final r = await http
          .get(Uri.parse('$kApiBase$path'))
          .timeout(const Duration(seconds: 12));
      if (r.statusCode == 200) {
        final v = jsonDecode(r.body);
        if (v is Map<String, dynamic>) {
          await _save(cacheName, r.body);
          return v;
        }
      }
    } catch (_) {}
    return _cached(cacheName);
  }

  Future<int> cachedDocCount() async {
    try {
      final d = await _dir();
      return d.listSync().whereType<File>().length;
    } catch (_) {
      return 0;
    }
  }

  Future<HomeSnapshot> loadHome() async {
    final v = await doc('/api/version', 'version');
    final m = await doc('/api/manhaj', 'manhaj');
    final de = await doc('/api/de', 'de');
    final meta = m == null ? null : m['meta'];
    final stages = m != null && m['stages'] is List ? (m['stages'] as List).length : 0;
    final dmeta = de == null ? null : de['meta'];
    return HomeSnapshot(
      build: _s(v == null ? null : v['build'], '—'),
      manhajTitle: _s(meta is Map ? meta['title'] : null, 'المنهج التأصيلي للتجويد'),
      manhajStages: stages,
      deCourse: _s(dmeta is Map ? dmeta['course'] : null, '—'),
      fromCache: v == null,
      cachedDocs: await cachedDocCount(),
    );
  }
}
