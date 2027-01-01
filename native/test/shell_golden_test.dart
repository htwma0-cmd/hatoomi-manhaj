import 'dart:io';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hatoomi_native/api.dart';
import 'package:hatoomi_native/main.dart';

const _snap = HomeSnapshot(
  build: '1.6.9.246',
  manhajTitle: 'المنهج التأصيلي للتجويد',
  manhajStages: 6,
  deCourse: 'Netzwerk neu A1/A2 (Klett)',
  fromCache: false,
  cachedDocs: 3,
);

Future<void> _fonts() async {
  final loader = FontLoader('NotoNaskh');
  loader.addFont(rootBundle.load('assets/fonts/NotoNaskhArabic-Regular.ttf'));
  await loader.load();
  // Material icons live in the SDK cache, not in the app bundle: load them so the
  // screenshots show the real bottom bar instead of empty squares.
  try {
    final root = Platform.environment['FLUTTER_ROOT'];
    if (root != null) {
      final f = File('$root/bin/cache/artifacts/material_fonts/MaterialIcons-Regular.otf');
      if (f.existsSync()) {
        final icons = FontLoader('MaterialIcons')
          ..addFont(Future.value(ByteData.view(f.readAsBytesSync().buffer)));
        await icons.load();
      }
    }
  } catch (_) {}
}

void main() {
  setUpAll(_fonts);

  Future<void> shoot(WidgetTester tester, ThemeMode mode, String file) async {
    tester.view.physicalSize = const Size(412, 915);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(HatoomiApp(
      loader: () async => _snap,
      themeMode: mode,
      preview: true,
    ));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 250));
    await expectLater(find.byType(HatoomiApp), matchesGoldenFile(file));
  }

  testWidgets('shell home light', (t) => shoot(t, ThemeMode.light, 'goldens/shell_home_light.png'));
  testWidgets('shell home dark', (t) => shoot(t, ThemeMode.dark, 'goldens/shell_home_dark.png'));
}
