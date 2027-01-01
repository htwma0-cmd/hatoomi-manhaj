import 'package:flutter/material.dart';

import 'api.dart';
import 'shell.dart';
import 'theme.dart';

void main() => runApp(const HatoomiApp());

class HatoomiApp extends StatelessWidget {
  const HatoomiApp({super.key, this.loader, this.themeMode = ThemeMode.system, this.preview = false});

  final HomeLoader? loader;
  final ThemeMode themeMode;
  final bool preview;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'حتومي',
      debugShowCheckedModeBanner: false,
      theme: HatoomiTheme.light(),
      darkTheme: HatoomiTheme.dark(),
      themeMode: themeMode,
      builder: (context, child) =>
          Directionality(textDirection: TextDirection.rtl, child: child ?? const SizedBox.shrink()),
      home: HatoomiShell(loader: loader ?? Api.instance.loadHome, preview: preview),
    );
  }
}
