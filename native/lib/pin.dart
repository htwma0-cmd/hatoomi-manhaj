import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The PIN lives only on this device, exactly like the web app's localStorage PIN.
class PinStore {
  static const _key = 'hatoomi.pin';
  static const minLength = 4;

  static String _hash(String pin, String salt) =>
      sha256.convert(utf8.encode('$salt:$pin')).toString();

  static Future<bool> has() async {
    try {
      final p = await SharedPreferences.getInstance();
      return p.containsKey(_key);
    } catch (_) {
      return false;
    }
  }

  static Future<void> set(String pin) async {
    final salt = DateTime.now().microsecondsSinceEpoch.toRadixString(36);
    final p = await SharedPreferences.getInstance();
    await p.setString(
      _key,
      jsonEncode({'salt': salt, 'hash': _hash(pin, salt), 'len': pin.length}),
    );
  }

  static Future<bool> verify(String pin) async {
    try {
      final p = await SharedPreferences.getInstance();
      final raw = p.getString(_key);
      if (raw == null) return false;
      final m = jsonDecode(raw) as Map<String, dynamic>;
      return _hash(pin, '${m['salt']}') == m['hash'];
    } catch (_) {
      return false;
    }
  }

  static Future<void> clear() async {
    try {
      final p = await SharedPreferences.getInstance();
      await p.remove(_key);
    } catch (_) {}
  }
}
