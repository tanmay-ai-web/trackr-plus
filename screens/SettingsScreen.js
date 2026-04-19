import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useSubscriptions } from '../utils/SubscriptionContext';
import { typography, spacing, radius } from '../theme/theme';
import { formatCurrency, getTotalMonthly } from '../utils/helpers';

// ── Setting Row ───────────────────────────────────────────────────────────────
const SettingRow = ({ symbol, label, description, right, onPress, theme, isDark, isLast = false }) => (
  <TouchableOpacity
    style={[
      styles.settingRow,
      { borderBottomColor: isLast ? 'transparent' : (isDark ? 'rgba(0,212,255,0.08)' : theme.separator) },
    ]}
    onPress={onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={[styles.settingIcon, { borderColor: isDark ? 'rgba(0,212,255,0.15)' : theme.cardBorder }]}>
      <Text style={[styles.settingIconText, { color: theme.neonCyan }]}>{symbol}</Text>
    </View>
    <View style={styles.settingInfo}>
      <Text style={[styles.settingLabel, { color: theme.text }]}>{label}</Text>
      {description && (
        <Text style={[styles.settingDesc, { color: theme.textMuted }]}>{description}</Text>
      )}
    </View>
    {right}
  </TouchableOpacity>
);

// ── Section Header ────────────────────────────────────────────────────────────
const SectionHeader = ({ title, theme }) => (
  <View style={styles.sectionHeaderWrapper}>
    <View style={[styles.sectionDot, { backgroundColor: theme.neonCyan, shadowColor: theme.neonCyan }]} />
    <Text style={[styles.sectionHeader, { color: theme.neonCyan }]}>{title}</Text>
  </View>
);

const SettingsScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { subscriptions } = useSubscriptions();
  const totalMonthly = getTotalMonthly(subscriptions);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const dynamicStyles = makeStyles(theme, isDark);

  return (
    <SafeAreaView style={dynamicStyles.safe}>
      <ScrollView contentContainerStyle={dynamicStyles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── Header ───────────────────────────────── */}
          <Text style={dynamicStyles.sysLabel}>◈ SYSTEM MODULE</Text>
          <Text style={dynamicStyles.heading}>SETTINGS</Text>
          <View style={dynamicStyles.headingUnderline} />

          {/* ── Profile HUD Card ─────────────────────── */}
          <View style={dynamicStyles.profileCard}>
            {/* Corner decorations */}
            <View style={[dynamicStyles.cornerTL, { borderColor: theme.neonCyan }]} />
            <View style={[dynamicStyles.cornerBR, { borderColor: theme.neonCyan }]} />

            <View style={dynamicStyles.profileTop}>
              <View style={dynamicStyles.avatarHex}>
                <Text style={dynamicStyles.avatarSymbol}>◈</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={dynamicStyles.profileName}>HACKATHON USER</Text>
                <Text style={dynamicStyles.profileEmail}>trackrplus@demo.com</Text>
                <View style={dynamicStyles.profileBadge}>
                  <Text style={dynamicStyles.profileBadgeText}>✦ PREMIUM NODE</Text>
                </View>
              </View>
            </View>

            <View style={dynamicStyles.profileDividerH} />

            <View style={dynamicStyles.profileStatsRow}>
              <View style={dynamicStyles.profileStat}>
                <Text style={dynamicStyles.profileStatVal}>{subscriptions.length}</Text>
                <Text style={dynamicStyles.profileStatLabel}>NODES</Text>
              </View>
              <View style={dynamicStyles.profileStatDivider} />
              <View style={dynamicStyles.profileStat}>
                <Text style={dynamicStyles.profileStatVal}>{formatCurrency(totalMonthly)}</Text>
                <Text style={dynamicStyles.profileStatLabel}>MONTHLY</Text>
              </View>
              <View style={dynamicStyles.profileStatDivider} />
              <View style={dynamicStyles.profileStat}>
                <Text style={dynamicStyles.profileStatVal}>{formatCurrency(totalMonthly * 12)}</Text>
                <Text style={dynamicStyles.profileStatLabel}>YEARLY</Text>
              </View>
            </View>
          </View>

          {/* ── Appearance ───────────────────────────── */}
          <SectionHeader title="◈ DISPLAY CONFIG" theme={theme} />
          <View style={[dynamicStyles.settingsGroup, { borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder }]}>
            <SettingRow
              symbol={isDark ? '◑' : '○'}
              label="Dark Mode"
              description={isDark ? 'Cyberpunk dark engaged' : 'Light holographic mode'}
              theme={theme}
              isDark={isDark}
              isLast
              right={
                <Switch
                  value={isDark}
                  onValueChange={toggleTheme}
                  trackColor={{ false: theme.inputBorder, true: theme.neonCyan + '80' }}
                  thumbColor={isDark ? theme.neonCyan : '#FFFFFF'}
                />
              }
            />
          </View>

          {/* ── Notifications ────────────────────────── */}
          <SectionHeader title="◈ ALERT SYSTEM" theme={theme} />
          <View style={[dynamicStyles.settingsGroup, { borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder }]}>
            <SettingRow
              symbol="◉"
              label="Renewal Reminders"
              description="3 cycles before billing event"
              theme={theme}
              isDark={isDark}
              right={
                <Switch
                  value={true}
                  trackColor={{ false: theme.inputBorder, true: theme.neonCyan + '80' }}
                  thumbColor={theme.neonCyan}
                />
              }
            />
            <SettingRow
              symbol="▲"
              label="Monthly Summary"
              description="Digest transmission every cycle"
              theme={theme}
              isDark={isDark}
              isLast
              right={
                <Switch
                  value={false}
                  trackColor={{ false: theme.inputBorder, true: theme.neonCyan + '80' }}
                  thumbColor={isDark ? theme.textMuted : '#FFFFFF'}
                />
              }
            />
          </View>

          {/* ── Data ─────────────────────────────────── */}
          <SectionHeader title="◈ DATA NEXUS" theme={theme} />
          <View style={[dynamicStyles.settingsGroup, { borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder }]}>
            <SettingRow
              symbol="◈"
              label="Export Data"
              description="Download matrix as CSV"
              theme={theme}
              isDark={isDark}
              right={<Text style={[dynamicStyles.chevron, { color: theme.neonCyan }]}>›</Text>}
              onPress={() => {}}
            />
            <SettingRow
              symbol="◎"
              label="Sync Backup"
              description="Last sync: NEVER"
              theme={theme}
              isDark={isDark}
              right={<Text style={[dynamicStyles.chevron, { color: theme.neonCyan }]}>›</Text>}
              onPress={() => {}}
            />
            <SettingRow
              symbol="■"
              label="Privacy Protocol"
              description="View encryption terms"
              theme={theme}
              isDark={isDark}
              isLast
              right={<Text style={[dynamicStyles.chevron, { color: theme.neonCyan }]}>›</Text>}
              onPress={() => {}}
            />
          </View>

          {/* ── About ─────────────────────────────────── */}
          <SectionHeader title="◈ SYSTEM INFO" theme={theme} />
          <View style={[dynamicStyles.settingsGroup, { borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder }]}>
            <SettingRow
              symbol="▲"
              label="Build Version"
              description="TRACKR+ v1.0.0"
              theme={theme}
              isDark={isDark}
              right={
                <View style={[dynamicStyles.versionBadge, { borderColor: theme.neonGreen + '50' }]}>
                  <Text style={[dynamicStyles.versionText, { color: theme.neonGreen }]}>LATEST</Text>
                </View>
              }
            />
            <SettingRow
              symbol="✦"
              label="Rate TRACKR+"
              description="Send upvote signal"
              theme={theme}
              isDark={isDark}
              isLast
              right={<Text style={[dynamicStyles.chevron, { color: theme.neonCyan }]}>›</Text>}
              onPress={() => {}}
            />
          </View>

          {/* ── Footer ─────────────────────────────────── */}
          <View style={dynamicStyles.footer}>
            <Text style={[dynamicStyles.footerLogo, { color: theme.neonCyan }]}>TRACKR+</Text>
            <View style={[dynamicStyles.footerLine, { backgroundColor: theme.neonCyan + '30' }]} />
            <Text style={[dynamicStyles.footerText, { color: theme.textMuted }]}>
              BUILT WITH ◈ FOR HACKATHON 2026
            </Text>
            <Text style={[dynamicStyles.footerSubText, { color: theme.textMuted + '80' }]}>
              REACT NATIVE · EXPO · OPEN SOURCE
            </Text>
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    borderBottomWidth: 1,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    backgroundColor: 'transparent',
  },
  settingIconText: { fontSize: 14, fontWeight: '700' },
  settingInfo: { flex: 1 },
  settingLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  settingDesc: { fontSize: 10, marginTop: 2, letterSpacing: 0.3 },
  sectionHeaderWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.sm,
    gap: 8,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 5,
    elevation: 4,
  },
  sectionHeader: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
  },
});

const makeStyles = (theme, isDark) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.background },
    content: { padding: spacing.base, paddingBottom: 110 },

    sysLabel: {
      fontSize: 9,
      color: theme.neonCyan,
      letterSpacing: 3,
      fontWeight: '700',
      marginTop: spacing.sm,
      marginBottom: 4,
    },
    heading: {
      fontSize: 28,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
      marginBottom: 6,
    },
    headingUnderline: {
      height: 2,
      width: 50,
      backgroundColor: theme.neonCyan,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
      marginBottom: spacing.xl,
    },

    // ── Profile card ───────────────────────────
    profileCard: {
      borderRadius: radius.md,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.25)' : theme.cardBorder,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 8,
      overflow: 'hidden',
    },
    cornerTL: {
      position: 'absolute',
      top: 10,
      left: 10,
      width: 20,
      height: 20,
      borderTopWidth: 2,
      borderLeftWidth: 2,
      borderRadius: 2,
    },
    cornerBR: {
      position: 'absolute',
      bottom: 10,
      right: 10,
      width: 20,
      height: 20,
      borderBottomWidth: 2,
      borderRightWidth: 2,
      borderRadius: 2,
    },
    profileTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.base,
      gap: spacing.md,
    },
    avatarHex: {
      width: 60,
      height: 60,
      borderRadius: radius.sm,
      backgroundColor: theme.accentLight,
      borderWidth: 1.5,
      borderColor: theme.neonCyan + '60',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 10,
      elevation: 5,
    },
    avatarSymbol: {
      fontSize: 24,
      color: theme.neonCyan,
      fontWeight: '900',
    },
    profileName: {
      color: theme.text,
      fontSize: 14,
      fontWeight: '900',
      letterSpacing: 2,
    },
    profileEmail: {
      color: theme.textMuted,
      fontSize: 10,
      marginTop: 2,
      marginBottom: 6,
      letterSpacing: 0.5,
    },
    profileBadge: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.neonCyan + '50',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: radius.sm,
      alignSelf: 'flex-start',
    },
    profileBadgeText: {
      color: theme.neonCyan,
      fontSize: 8,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    profileDividerH: {
      height: 1,
      backgroundColor: isDark ? 'rgba(0,212,255,0.15)' : theme.separator,
      marginBottom: spacing.base,
    },
    profileStatsRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    profileStat: { alignItems: 'center', flex: 1 },
    profileStatVal: {
      color: theme.neonCyan,
      fontSize: typography.sizes.sm,
      fontWeight: '900',
      marginBottom: 3,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.6,
      shadowRadius: 6,
      elevation: 4,
    },
    profileStatLabel: {
      color: theme.textMuted,
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1.5,
    },
    profileStatDivider: {
      width: 1,
      height: 30,
      backgroundColor: isDark ? 'rgba(0,212,255,0.15)' : theme.separator,
    },

    // ── Settings group ─────────────────────────
    settingsGroup: {
      borderRadius: radius.md,
      borderWidth: 1,
      overflow: 'hidden',
      marginBottom: spacing.xl,
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
    },

    // ── Misc elements ──────────────────────────
    chevron: { fontSize: 22, fontWeight: '300' },
    versionBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: radius.sm,
      borderWidth: 1,
      backgroundColor: 'transparent',
    },
    versionText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1.5,
    },

    // ── Footer ─────────────────────────────────
    footer: { alignItems: 'center', marginTop: spacing.base, paddingBottom: spacing.xl },
    footerLogo: {
      fontSize: 22,
      fontWeight: '900',
      marginBottom: spacing.sm,
      letterSpacing: 4,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 10,
      elevation: 5,
    },
    footerLine: {
      width: 60,
      height: 1,
      marginBottom: spacing.sm,
    },
    footerText: { fontSize: 9, marginBottom: 4, letterSpacing: 2, fontWeight: '700' },
    footerSubText: { fontSize: 9, letterSpacing: 1.5, fontWeight: '600' },
  });

export default SettingsScreen;
