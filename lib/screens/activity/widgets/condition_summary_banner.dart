import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/providers/bmkg_providers.dart';
import '../../../core/providers/emergency_broadcast_provider.dart';
import '../../../routing/app_router.dart';
import '../../../theme/app_colors.dart';
import '../../../theme/app_spacing.dart';
import '../../../theme/app_text_styles.dart';

/// Atlas bulletin with the latest available source and its delivery state.
class ConditionSummaryBanner extends ConsumerWidget {
  const ConditionSummaryBanner({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final alert = ref.watch(activeBroadcastAlertProvider);
    final quakeState = ref.watch(latestBmkgQuakeProvider);
    final quake = quakeState.asData?.value;

    final headline = alert?.headline ??
        (quake == null ? 'Pantauan bencana' : 'Gempa ${quake.formattedMagnitude}');
    final source = alert == null
        ? 'Informasi BMKG'
        : 'Siaran Wero · ${alert.source}';
    final String summary;
    if (alert != null) {
      summary = 'Status siaran: ${alert.severity}';
    } else if (quake != null) {
      summary = quake.wilayah;
    } else if (quakeState.isLoading) {
      summary = 'Memuat laporan BMKG…';
    } else if (quakeState.hasError) {
      summary = 'Laporan gagal dimuat';
    } else {
      summary = 'Belum ada laporan yang tersedia';
    }

    return Material(
      color: AppColors.surfaceWhite,
      elevation: 2,
      shadowColor: AppColors.primaryNavy,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(22),
        side: const BorderSide(color: AppColors.primaryNavy),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => context.push(AppRoutes.statistics),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Stack(
              alignment: Alignment.bottomCenter,
              children: [
                Positioned.fill(
                  child: Ink.image(
                    image: const AssetImage('assets/images/atlas/merapi.webp'),
                    fit: BoxFit.cover,
                    alignment: Alignment.topCenter,
                  ),
                ),
                Align(
                  alignment: Alignment.bottomLeft,
                  child: Container(
                    margin: const EdgeInsets.all(AppSpacing.md),
                    padding: const EdgeInsets.symmetric(
                      horizontal: AppSpacing.base,
                      vertical: AppSpacing.md,
                    ),
                    constraints: const BoxConstraints(maxWidth: 300),
                    decoration: BoxDecoration(
                      color: AppColors.backgroundCream,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(source, style: AppTextStyles.badge),
                        const SizedBox(height: AppSpacing.xs),
                        Semantics(
                          header: true,
                          child: Text(headline, style: AppTextStyles.screenTitle),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 148),
              ],
            ),
            ListTile(
              title: Text(summary, style: AppTextStyles.cardTitle),
              subtitle: Text(
                'Buka riwayat bencana',
                style: AppTextStyles.bodySecondary,
              ),
              trailing: const Icon(Icons.arrow_forward_rounded),
            ),
          ],
        ),
      ),
    );
  }
}
