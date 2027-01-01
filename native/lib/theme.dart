import 'package:flutter/material.dart';

class C {
  static const lightBg = Color(0xFFF3F6FC);
  static const lightInk = Color(0xFF17233D);
  static const lightGlass = Color(0xFFFFFFFF);
  static const lightLine = Color(0xFFD3DCEC);
  static const lightGold = Color(0xFF8D4F00);
  static const lightOk = Color(0xFF086E6A);
  static const lightInfo = Color(0xFF3559D8);
  static const lightMuted = Color(0xFF54617D);
  static const darkBg = Color(0xFF0D1424);
  static const darkInk = Color(0xFFEAF0FF);
  static const darkGlass = Color(0xFF151F35);
  static const darkLine = Color(0xFF2B3A59);
  static const darkGold = Color(0xFFF0B45E);
  static const darkOk = Color(0xFF50D6C8);
  static const darkInfo = Color(0xFF8EA7FF);
  static const darkMuted = Color(0xFFA3B0CC);
}

class HatoomiTheme {
  static ThemeData light() => _build(Brightness.light);
  static ThemeData dark() => _build(Brightness.dark);

  static ThemeData _build(Brightness b) {
    final d = b == Brightness.dark;
    final scheme = ColorScheme(
      brightness: b,
      primary: d ? C.darkGold : C.lightGold,
      onPrimary: d ? C.darkBg : Colors.white,
      secondary: d ? C.darkOk : C.lightOk,
      onSecondary: d ? C.darkBg : Colors.white,
      error: const Color(0xFFB3261E),
      onError: Colors.white,
      surface: d ? C.darkGlass : C.lightGlass,
      onSurface: d ? C.darkInk : C.lightInk,
    );
    return ThemeData(
      useMaterial3: true,
      brightness: b,
      colorScheme: scheme,
      fontFamily: 'NotoNaskh',
      scaffoldBackgroundColor: d ? C.darkBg : C.lightBg,
      dividerColor: d ? C.darkLine : C.lightLine,
      cardTheme: CardThemeData(
        color: d ? C.darkGlass : C.lightGlass,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: d ? C.darkLine : C.lightLine),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: d ? C.darkGlass : C.lightGlass,
        indicatorColor: (d ? C.darkGold : C.lightGold).withValues(alpha: .16),
        labelTextStyle: WidgetStatePropertyAll(
          TextStyle(fontSize: 11, fontFamily: 'NotoNaskh', color: d ? C.darkInk : C.lightInk),
        ),
      ),
    );
  }
}
