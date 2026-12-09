import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../routing/app_router.dart';
import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_text_styles.dart';
import '../widgets/atlas_primary_button.dart';

/// Lets a guest choose a sample monitoring area before signing in.
class OnboardingRegionScreen extends StatefulWidget {
  const OnboardingRegionScreen({super.key});

  @override
  State<OnboardingRegionScreen> createState() => _OnboardingRegionScreenState();
}

class _OnboardingRegionScreenState extends State<OnboardingRegionScreen> {
  static const _preferenceKey = 'wero_onboarding_sample_monitoring_area';
  static const _areas = <_MonitoringArea>[
    _MonitoringArea(
      id: 'merapi-sleman',
      name: 'Lereng Merapi',
      location: 'Sleman, DI Yogyakarta',
      accent: Color(0xFFDCE5EF),
    ),
    _MonitoringArea(
      id: 'semeru-lumajang',
      name: 'Lereng Semeru',
      location: 'Lumajang, Jawa Timur',
      accent: Color(0xFFF9DDC6),
    ),
    _MonitoringArea(
      id: 'marapi-agam',
      name: 'Lereng Marapi',
      location: 'Agam, Sumatera Barat',
      accent: Color(0xFFE7E9F5),
    ),
  ];

  final _searchController = TextEditingController();
  String? _selectedAreaId;
  bool _isLoading = true;
  bool _isSaving = false;
  bool _saveFailed = false;

  List<_MonitoringArea> get _filteredAreas {
    final query = _searchController.text.trim().toLowerCase();
    if (query.isEmpty) return _areas;
    return _areas.where((area) {
      return '${area.name} ${area.location}'.toLowerCase().contains(query);
    }).toList();
  }

  @override
  void initState() {
    super.initState();
    _searchController.addListener(_handleSearchChanged);
    _restoreSelection();
  }

  @override
  void dispose() {
    _searchController
      ..removeListener(_handleSearchChanged)
      ..dispose();
    super.dispose();
  }

  void _handleSearchChanged() {
    final selected = _selectedAreaId;
    if (selected == null || _filteredAreas.any((area) => area.id == selected)) {
      setState(() {});
      return;
    }
    setState(() {
      _selectedAreaId = null;
      _saveFailed = false;
    });
  }

  Future<void> _restoreSelection() async {
    String? selectedAreaId;
    try {
      final preferences = await SharedPreferences.getInstance();
      final savedAreaId = preferences.getString(_preferenceKey);
      if (_areas.any((area) => area.id == savedAreaId)) {
        selectedAreaId = savedAreaId;
      }
    } catch (_) {
      // The user can choose an area again if local storage cannot be read.
    }
    if (!mounted) return;
    setState(() {
      _selectedAreaId = selectedAreaId;
      _isLoading = false;
    });
  }

  Future<void> _saveAndContinue() async {
    final selectedAreaId = _selectedAreaId;
    if (selectedAreaId == null || _isSaving) return;

    setState(() {
      _isSaving = true;
      _saveFailed = false;
    });

    var saved = false;
    try {
      final preferences = await SharedPreferences.getInstance();
      saved = await preferences.setString(_preferenceKey, selectedAreaId);
    } catch (_) {
      // Keep the user here and let them retry if local storage is unavailable.
    }
    if (!mounted) return;
    setState(() {
      _isSaving = false;
      _saveFailed = !saved;
    });
    if (saved && ModalRoute.of(context)?.isCurrent == true) {
      context.push(AppRoutes.login);
    }
  }

  @override
  Widget build(BuildContext context) {
    final canSelect = !_isLoading && !_isSaving;
    final visibleAreas = _filteredAreas;

    return Scaffold(
      backgroundColor: AppColors.backgroundCream,
      appBar: AppBar(
        backgroundColor: AppColors.backgroundCream,
        leading: BackButton(
          onPressed: () {
            if (context.canPop()) {
              context.pop();
            } else {
              context.go(AppRoutes.onboarding);
            }
          },
        ),
        title: Image.asset(
          'assets/images/atlas/wordmark.webp',
          width: 78,
          semanticLabel: 'Wero',
        ),
      ),
      body: SafeArea(
        top: false,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.xl,
                AppSpacing.sm,
                AppSpacing.xl,
                AppSpacing.md,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'PILIH AREA PANTAUAN',
                    style: AppTextStyles.badge.copyWith(
                      color: AppColors.mutedText,
                      letterSpacing: 1.1,
                    ),
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Semantics(
                    header: true,
                    child: Text(
                      'Wilayah mana yang mau kamu pantau?',
                      style: AppTextStyles.display.copyWith(
                        fontSize: 30,
                        fontWeight: FontWeight.w800,
                        height: 1.1,
                        letterSpacing: -1.0,
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    'Pilih satu wilayah untuk melihat contoh pantauan Wero.',
                    style: AppTextStyles.bodySecondary,
                  ),
                  const SizedBox(height: AppSpacing.md),
                  TextField(
                    controller: _searchController,
                    textInputAction: TextInputAction.search,
                    decoration: InputDecoration(
                      hintText: 'Cari gunung atau kabupaten',
                      prefixIcon: const Icon(Icons.search_rounded),
                      suffixIcon: _searchController.text.isEmpty
                          ? null
                          : IconButton(
                              tooltip: 'Hapus pencarian',
                              onPressed: _searchController.clear,
                              icon: const Icon(Icons.close_rounded),
                            ),
                      filled: true,
                      fillColor: AppColors.surfaceWhite,
                      contentPadding: const EdgeInsets.symmetric(
                        vertical: AppSpacing.md,
                      ),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(16),
                        borderSide: const BorderSide(color: AppColors.border),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(16),
                        borderSide: const BorderSide(color: AppColors.border),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(16),
                        borderSide: const BorderSide(
                          color: AppColors.primaryNavy,
                          width: 1.5,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    'Area di bawah adalah contoh untuk demo.',
                    style: AppTextStyles.caption,
                  ),
                ],
              ),
            ),
            Expanded(
              child: visibleAreas.isEmpty
                  ? Center(
                      child: Padding(
                        padding: const EdgeInsets.all(AppSpacing.xl),
                        child: Text(
                          'Belum ada wilayah yang cocok.\nCoba nama gunung atau kabupatennya.',
                          textAlign: TextAlign.center,
                          style: AppTextStyles.bodySecondary,
                        ),
                      ),
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(
                        AppSpacing.xl,
                        AppSpacing.xs,
                        AppSpacing.xl,
                        AppSpacing.md,
                      ),
                      itemCount: visibleAreas.length,
                      separatorBuilder: (context, index) =>
                          const SizedBox(height: AppSpacing.sm),
                      itemBuilder: (context, index) {
                        final area = visibleAreas[index];
                        final isSelected = _selectedAreaId == area.id;
                        return _MonitoringAreaCard(
                          area: area,
                          isSelected: isSelected,
                          onTap: canSelect
                              ? () => setState(() {
                                    _selectedAreaId = area.id;
                                    _saveFailed = false;
                                  })
                              : null,
                        );
                      },
                    ),
            ),
            SafeArea(
              top: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(
                  AppSpacing.xl,
                  AppSpacing.sm,
                  AppSpacing.xl,
                  AppSpacing.md,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (_saveFailed)
                      Padding(
                        padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                        child: Semantics(
                          liveRegion: true,
                          child: Text(
                            'Wilayah belum tersimpan. Coba lagi.',
                            style: AppTextStyles.body.copyWith(
                              color: Theme.of(context).colorScheme.error,
                            ),
                          ),
                        ),
                      ),
                    Align(
                      alignment: Alignment.centerRight,
                      child: AtlasPrimaryButton(
                        label: _isSaving ? 'Menyimpan…' : 'Simpan wilayah',
                        onPressed: canSelect && _selectedAreaId != null
                            ? _saveAndContinue
                            : null,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MonitoringArea {
  const _MonitoringArea({
    required this.id,
    required this.name,
    required this.location,
    required this.accent,
  });

  final String id;
  final String name;
  final String location;
  final Color accent;
}

class _MonitoringAreaCard extends StatelessWidget {
  const _MonitoringAreaCard({
    required this.area,
    required this.isSelected,
    required this.onTap,
  });

  final _MonitoringArea area;
  final bool isSelected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final borderColor = isSelected ? AppColors.primaryNavy : AppColors.border;

    return Semantics(
      button: true,
      selected: isSelected,
      label: '${area.name}, ${area.location}',
      child: Material(
        color: isSelected ? const Color(0xFFFFF4EC) : AppColors.surfaceWhite,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: BorderSide(color: borderColor, width: isSelected ? 1.5 : 1),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(AppSpacing.md),
            child: Row(
              children: [
                Container(
                  width: 54,
                  height: 54,
                  decoration: BoxDecoration(
                    color: area.accent,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Icon(
                    Icons.landscape_rounded,
                    color: AppColors.primaryNavy,
                    size: 30,
                  ),
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(area.name, style: AppTextStyles.cardTitle),
                      const SizedBox(height: AppSpacing.xs),
                      Text(area.location, style: AppTextStyles.caption),
                    ],
                  ),
                ),
                const SizedBox(width: AppSpacing.sm),
                Icon(
                  isSelected
                      ? Icons.check_circle_rounded
                      : Icons.radio_button_unchecked_rounded,
                  color: isSelected
                      ? AppColors.primaryNavy
                      : AppColors.mutedText,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
