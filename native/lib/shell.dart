import 'package:flutter/material.dart';

import 'api.dart';
import 'pin.dart';
import 'theme.dart';

class HatoomiShell extends StatefulWidget {
  const HatoomiShell({super.key, required this.loader, this.preview = false});

  final HomeLoader loader;
  final bool preview;

  @override
  State<HatoomiShell> createState() => _HatoomiShellState();
}

class _HatoomiShellState extends State<HatoomiShell> {
  int _tab = 0;

  static const _titles = ['الرئيسية', 'المصحف', 'تعلّم', 'المختبرات', 'الإعدادات'];

  @override
  Widget build(BuildContext context) {
    final pages = widget.preview
        ? <Widget>[_HomeTab(loader: widget.loader)]
        : <Widget>[
            _HomeTab(loader: widget.loader),
            const _QuranTab(),
            const _LearnTab(),
            const _LabsTab(),
            const _SettingsTab(),
          ];
    return Scaffold(
      appBar: AppBar(
        title: Text(_titles[_tab]),
        centerTitle: false,
        backgroundColor: Theme.of(context).scaffoldBackgroundColor,
        surfaceTintColor: Colors.transparent,
      ),
      body: SafeArea(child: IndexedStack(index: _tab.clamp(0, pages.length - 1), children: pages)),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'الرئيسية'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'المصحف'),
          NavigationDestination(icon: Icon(Icons.school_outlined), selectedIcon: Icon(Icons.school), label: 'تعلّم'),
          NavigationDestination(icon: Icon(Icons.science_outlined), selectedIcon: Icon(Icons.science), label: 'المختبرات'),
          NavigationDestination(icon: Icon(Icons.settings_outlined), selectedIcon: Icon(Icons.settings), label: 'الإعدادات'),
        ],
      ),
    );
  }
}

class _Card extends StatelessWidget {
  const _Card({required this.title, this.sub, this.child});

  final String title;
  final String? sub;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: t.cardTheme.color,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: t.dividerColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
          if (sub != null) ...[
            const SizedBox(height: 4),
            Text(sub!, style: TextStyle(fontSize: 12.5, color: t.colorScheme.onSurface.withValues(alpha: .65))),
          ],
          if (child != null) ...[const SizedBox(height: 10), child!],
        ],
      ),
    );
  }
}

class _Chip extends StatelessWidget {
  const _Chip(this.text, {this.ok = false});
  final String text;
  final bool ok;

  @override
  Widget build(BuildContext context) {
    final t = Theme.of(context);
    final c = ok ? t.colorScheme.secondary : t.colorScheme.onSurface.withValues(alpha: .55);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: c.withValues(alpha: .12),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(text, style: TextStyle(fontSize: 11.5, color: c)),
    );
  }
}

class _HomeTab extends StatelessWidget {
  const _HomeTab({required this.loader});
  final HomeLoader loader;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<HomeSnapshot>(
      future: loader(),
      builder: (context, snap) {
        final s = snap.data ?? HomeSnapshot.empty;
        final loading = snap.connectionState != ConnectionState.done;
        return ListView(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
          children: [
            Row(
              children: [
                const Expanded(
                  child: Text('السلام عليكم', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700)),
                ),
                _Chip(loading ? 'بيحمّل…' : 'بناء ${s.build}', ok: !loading),
              ],
            ),
            const SizedBox(height: 12),
            _Card(
              title: s.manhajTitle,
              sub: s.manhajStages > 0 ? '${s.manhajStages} مرحلة في المنهج' : 'بيقرا المنهج من الخادم',
              child: Row(children: [
                _Chip(s.fromCache ? 'من نسخة محفوظة' : 'من الخادم', ok: !s.fromCache),
              ]),
            ),
            _Card(title: 'تعلّم', sub: s.deCourse),
            _Card(
              title: 'المحتوى على الجهاز',
              sub: s.cachedDocs > 0 ? '${s.cachedDocs} مستند محفوظ وبيتقرا من غير نت' : 'لسه ما نزّلش حاجة',
              child: const Row(children: [_Chip('أوفلاين', ok: true)]),
            ),
            _Card(
              title: 'الغلاف الأصلي — مرحلة ١',
              sub: 'الشاشات دي مبنية جوّه التطبيق نفسه، مش موقع داخل إطار',
              child: Wrap(spacing: 6, runSpacing: 6, children: const [
                _Chip('رئيسية أصلية', ok: true),
                _Chip('مصحف'),
                _Chip('تعلّم'),
                _Chip('إعدادات + رمز'),
              ]),
            ),
          ],
        );
      },
    );
  }
}

class _QuranTab extends StatefulWidget {
  const _QuranTab();
  @override
  State<_QuranTab> createState() => _QuranTabState();
}

class _QuranTabState extends State<_QuranTab> {
  late Future<Map<String, dynamic>?> _f = Api.instance.doc('/api/quran/chapters', 'quran-chapters');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>?>(
      future: _f,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        final data = snap.data;
        final raw = data == null ? null : (data['chapters'] ?? data['data'] ?? data['surahs']);
        final list = raw is List ? raw : const [];
        if (list.isEmpty) {
          return ListView(padding: const EdgeInsets.all(16), children: const [
            _Card(title: 'المصحف', sub: 'مش قادر أجيب فهرس السور دلوقتي. جرّب تاني لما النت يرجع.'),
          ]);
        }
        return ListView.separated(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
          itemCount: list.length,
          separatorBuilder: (_, __) => Divider(height: 1, color: Theme.of(context).dividerColor),
          itemBuilder: (context, i) {
            final e = list[i];
            final m = e is Map ? e : const {};
            final name = '${m['name'] ?? m['name_ar'] ?? m['arabic'] ?? m['title'] ?? ''}';
            final n = '${m['number'] ?? m['id'] ?? i + 1}';
            return ListTile(
              contentPadding: EdgeInsets.zero,
              leading: CircleAvatar(radius: 16, child: Text(n, style: const TextStyle(fontSize: 11))),
              title: Text(name.isEmpty ? 'سورة $n' : name),
              subtitle: m['ayahs'] != null || m['verses'] != null
                  ? Text('${m['ayahs'] ?? m['verses']} آية', style: const TextStyle(fontSize: 12))
                  : null,
            );
          },
        );
      },
    );
  }
}

class _LearnTab extends StatefulWidget {
  const _LearnTab();
  @override
  State<_LearnTab> createState() => _LearnTabState();
}

class _LearnTabState extends State<_LearnTab> {
  late Future<Map<String, dynamic>?> _f = Api.instance.doc('/api/de', 'de');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>?>(
      future: _f,
      builder: (context, snap) {
        if (snap.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        final data = snap.data;
        final meta = data == null ? null : data['meta'];
        final path = meta is Map && meta['path'] is List ? (meta['path'] as List) : const [];
        return ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
          _Card(
            title: 'الألمانية',
            sub: meta is Map ? '${meta['course'] ?? 'Netzwerk neu'}' : 'بيقرا المحتوى من الخادم',
            child: Wrap(spacing: 6, runSpacing: 6, children: [
              for (final p in path) _Chip('$p', ok: true),
            ]),
          ),
          const _Card(title: 'الإنجليزية', sub: 'المدرّب بيتبني أصلي في المرحلة ٣'),
          const _Card(title: 'التجويد', sub: 'المنهج التأصيلي — الصفحات الأصلية في المرحلة ٢'),
        ]);
      },
    );
  }
}

class _LabsTab extends StatelessWidget {
  const _LabsTab();

  static const _labs = [
    ('مختبر التصميم', 'تخطيط، صور، أشكال، طبقات'),
    ('مختبر الصور', 'قص، لصق، تحويل'),
    ('مختبر المتجهات', 'SVG ومسارات'),
    ('مختبر الفيديو', 'مقاطع ومونتاج'),
    ('مختبر الحركة', 'انتقالات وتوقيت'),
    ('مختبر التخطيط', 'صفحات وشبكات'),
    ('مختبر 3D', 'مشاهد ومخارج'),
  ];

  @override
  Widget build(BuildContext context) {
    return ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
      const _Card(
        title: 'المختبرات',
        sub: 'في الغلاف الأصلي دي شاشة واحدة تجمع المختبرات. أدواتها تتبني أصلية في المرحلة ٤ — دلوقتي مفيش إطار ويب هنا.',
        child: Row(children: [_Chip('مرحلة ٤')]),
      ),
      for (final l in _labs)
        _Card(title: l.$1, sub: l.$2, child: const Row(children: [_Chip('لسه ما اتبناش')])),
    ]);
  }
}

class _SettingsTab extends StatefulWidget {
  const _SettingsTab();
  @override
  State<_SettingsTab> createState() => _SettingsTabState();
}

class _SettingsTabState extends State<_SettingsTab> {
  final _pin = TextEditingController();
  String _msg = '';
  bool _hasPin = false;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    final h = await PinStore.has();
    if (mounted) setState(() => _hasPin = h);
  }

  Future<void> _save() async {
    final v = _pin.text.trim();
    if (v.length < PinStore.minLength) {
      setState(() => _msg = 'الرمز ${PinStore.minLength} أرقام على الأقل');
      return;
    }
    setState(() => _busy = true);
    try {
      await PinStore.set(v);
      _pin.clear();
      if (mounted) setState(() => _msg = 'اتحفظ الرمز على الجهاز');
      await _refresh();
    } catch (e) {
      if (mounted) setState(() => _msg = 'مش قادر أحفظ الرمز هنا');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _check() async {
    final ok = await PinStore.verify(_pin.text.trim());
    if (mounted) setState(() => _msg = ok ? 'الرمز صح ✓' : 'الرمز غلط');
  }

  @override
  Widget build(BuildContext context) {
    return ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 24), children: [
      _Card(
        title: 'الرمز السري',
        sub: _hasPin ? 'مفعّل على الجهاز ده — بيتحفظ مشفّر ومش بيتزامن' : 'لسه ما اتظبطش',
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          TextField(
            controller: _pin,
            keyboardType: TextInputType.number,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'الرمز',
              border: OutlineInputBorder(),
              isDense: true,
            ),
          ),
          const SizedBox(height: 8),
          Row(children: [
            FilledButton(
              onPressed: _busy ? null : _save,
              child: Text(_hasPin ? 'غيّر الرمز' : 'حطّ الرمز'),
            ),
            const SizedBox(width: 8),
            OutlinedButton(onPressed: _busy ? null : _check, child: const Text('تحقّق')),
          ]),
          if (_msg.isNotEmpty) ...[
            const SizedBox(height: 8),
            Text(_msg, style: const TextStyle(fontSize: 12)),
          ],
        ]),
      ),
      const _Card(title: 'المزامنة', sub: 'بتقرا نفس مستندات الموقع من الخادم وبتخزّنها على الجهاز'),
      FutureBuilder<int>(
        future: Api.instance.cachedDocCount(),
        builder: (context, snap) => _Card(
          title: 'المحتوى المحفوظ',
          sub: snap.hasData ? '${snap.data} مستند على الجهاز' : 'بيتحسب…',
        ),
      ),
      FutureBuilder<Map<String, dynamic>?>(
        future: Api.instance.doc('/api/version', 'version'),
        builder: (context, snap) {
          final b = snap.data == null ? '—' : '${snap.data!['build'] ?? '—'}';
          return _Card(title: 'إصدار الخادم', sub: 'بناء $b');
        },
      ),
      const _Card(title: 'الغلاف', sub: 'حتومي 1.6.9 · غلاف أصلي (com.hatoomi.app2) — بيتثبّت جنب التطبيق القديم'),
    ]);
  }
}
