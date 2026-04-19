import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  ScrollView,
  Easing,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useSubscriptions } from '../utils/SubscriptionContext';
import { typography, spacing, radius } from '../theme/theme';
import { scannedSubscriptions } from '../data/mockData';
import { formatCurrency } from '../utils/helpers';

// ── Rotating scanner ring ────────────────────────────────────────────────────
const ScannerRing = ({ theme, active }) => {
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.8)).current;
  const innerRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.timing(innerRotate, {
          toValue: 1,
          duration: 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.6, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      rotateAnim.setValue(0);
      pulseAnim.setValue(0.8);
    }
  }, [active]);

  const spin = rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const spinInner = innerRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });

  return (
    <View style={scanStyles.scannerWrapper}>
      {/* Outer ring */}
      <Animated.View
        style={[
          scanStyles.outerRing,
          {
            borderColor: theme.neonCyan,
            transform: [{ rotate: spin }],
            shadowColor: theme.neonCyan,
          },
        ]}
      />
      {/* Inner ring */}
      <Animated.View
        style={[
          scanStyles.innerRing,
          {
            borderColor: theme.accent,
            transform: [{ rotate: spinInner }],
            shadowColor: theme.accent,
          },
        ]}
      />
      {/* Core */}
      <Animated.View
        style={[
          scanStyles.core,
          {
            backgroundColor: theme.accentLight,
            borderColor: theme.neonCyan,
            opacity: pulseAnim,
            shadowColor: theme.neonCyan,
          },
        ]}
      >
        <Text style={[scanStyles.coreSymbol, { color: theme.neonCyan }]}>
          {active ? '◎' : '◈'}
        </Text>
      </Animated.View>
    </View>
  );
};

const scanStyles = StyleSheet.create({
  scannerWrapper: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  outerRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderStyle: 'dashed',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 6,
  },
  innerRing: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  core: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 6,
  },
  coreSymbol: {
    fontSize: 22,
    fontWeight: '900',
  },
});

const ScanScreen = () => {
  const { theme, isDark } = useTheme();
  const { addScannedSubscriptions, subscriptions } = useSubscriptions();

  const [phase, setPhase] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [foundSubs, setFoundSubs] = useState([]);
  const [messages, setMessages] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  const scanMessages = [
    '◈ CONNECTING TO SMS NEXUS...',
    '◎ READING BANK NOTIFICATION STREAM...',
    '▲ ANALYSING PAYMENT PATTERNS...',
    '■ DETECTING RECURRING CHARGE NODES...',
    '✦ SCAN COMPLETE — COMPILING RESULTS...',
  ];

  const startScan = () => {
    setPhase('scanning');
    setProgress(0);
    setFoundSubs([]);
    setMessages([]);

    let step = 0;
    const interval = setInterval(() => {
      if (step < scanMessages.length) {
        setMessages((prev) => [...prev, scanMessages[step]]);
        setProgress(Math.round(((step + 1) / scanMessages.length) * 100));
        step++;
      } else {
        clearInterval(interval);
        const newSubs = scannedSubscriptions.filter(
          (s) => !subscriptions.find((existing) => existing.id === s.id)
        );
        setFoundSubs(newSubs);
        setPhase('done');
        addScannedSubscriptions(newSubs);
      }
    }, 500);
  };

  const reset = () => {
    setPhase('idle');
    setFoundSubs([]);
    setMessages([]);
    setProgress(0);
  };

  const styles = makeStyles(theme, isDark);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* ── Header ───────────────────────────────── */}
          <Text style={styles.sysLabel}>◈ DETECTION MODULE</Text>
          <Text style={styles.heading}>SMART SCAN</Text>
          <View style={styles.headingUnderline} />
          <Text style={styles.subheading}>
            Detect subscriptions from your SMS & bank notifications automatically
          </Text>

          {/* ── Sources chips ────────────────────────── */}
          <View style={styles.sourcesRow}>
            {['SMS INBOX', 'BANK ALERTS', 'UPI HISTORY'].map((src) => (
              <View key={src} style={[styles.sourceChip, { borderColor: theme.neonCyan + '40' }]}>
                <View style={[styles.sourceChipDot, { backgroundColor: theme.neonGreen, shadowColor: theme.neonGreen }]} />
                <Text style={[styles.sourceText, { color: theme.neonCyan }]}>{src}</Text>
              </View>
            ))}
          </View>

          {/* ── Main Scan Card ───────────────────────── */}
          <View style={styles.scanCard}>
            {/* Corner brackets */}
            <View style={[styles.cornerTL, { borderColor: theme.neonCyan }]} />
            <View style={[styles.cornerBR, { borderColor: theme.neonCyan }]} />

            {/* IDLE STATE */}
            {phase === 'idle' && (
              <View style={styles.idleState}>
                <ScannerRing theme={theme} active={false} />
                <Text style={styles.idleTitle}>AWAITING COMMAND</Text>
                <Text style={styles.idleDesc}>
                  Initialize a scan to analyse your messages and{'\n'}payment history for subscription nodes.
                </Text>
                <TouchableOpacity style={styles.scanBtn} onPress={startScan} activeOpacity={0.8}>
                  <View style={styles.scanBtnGlow} />
                  <Text style={styles.scanBtnText}>◈ INITIATE SCAN</Text>
                </TouchableOpacity>
                <Text style={styles.disclaimer}>
                  ■ MOCK SIMULATION — NO REAL DATA ACCESS
                </Text>
              </View>
            )}

            {/* SCANNING STATE */}
            {phase === 'scanning' && (
              <View style={styles.scanningState}>
                <ScannerRing theme={theme} active={true} />
                <Text style={styles.scanningTitle}>SCANNING...</Text>

                {/* Progress Bar */}
                <View style={styles.progressTrack}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progress}%`,
                        backgroundColor: theme.neonCyan,
                        shadowColor: theme.neonCyan,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.progressText, { color: theme.neonCyan }]}>{progress}%</Text>

                <View style={styles.logBox}>
                  {messages.map((msg, i) => (
                    <View key={i} style={styles.logLine}>
                      <Text style={[styles.logCursor, { color: theme.neonGreen }]}>›</Text>
                      <Text style={[styles.logText, { color: theme.textSecondary }]}>{msg}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* DONE STATE */}
            {phase === 'done' && (
              <View style={styles.doneState}>
                <Text style={[styles.doneSymbol, { color: foundSubs.length > 0 ? theme.neonGreen : theme.neonCyan }]}>
                  {foundSubs.length > 0 ? '◈' : '✦'}
                </Text>
                <Text style={[styles.doneTitle, { color: theme.text }]}>
                  {foundSubs.length > 0
                    ? `${foundSubs.length} NODE${foundSubs.length > 1 ? 'S' : ''} DETECTED`
                    : 'MATRIX SYNCED'}
                </Text>
                <Text style={styles.doneDesc}>
                  {foundSubs.length > 0
                    ? 'These have been injected into your dashboard.'
                    : 'No new subscriptions were detected.'}
                </Text>

                {foundSubs.map((sub) => (
                  <View key={sub.id} style={[styles.foundCard, { borderColor: sub.color + '40' }]}>
                    <View style={[styles.foundIcon, { backgroundColor: sub.colorLight, borderColor: sub.color + '40' }]}>
                      <Text style={{ fontSize: 18 }}>{sub.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.foundName, { color: theme.text }]}>{sub.name.toUpperCase()}</Text>
                      <Text style={[styles.foundCategory, { color: theme.textMuted }]}>
                        {sub.category.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.foundPrice, { color: sub.color }]}>
                      {formatCurrency(sub.price)}/{sub.cycle === 'monthly' ? 'MO' : 'YR'}
                    </Text>
                  </View>
                ))}

                <TouchableOpacity style={styles.rescanBtn} onPress={reset}>
                  <Text style={[styles.rescanBtnText, { color: theme.neonCyan }]}>◎ RESCAN MATRIX</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* ── How it works ─────────────────────────── */}
          {phase === 'idle' && (
            <View style={styles.tipsSection}>
              <Text style={styles.tipsTitle}>◈ SYSTEM PROTOCOL</Text>
              {[
                { symbol: '◎', text: 'Reads SMS for payment confirmation signals' },
                { symbol: '▲', text: 'Detects recurring bank debit patterns' },
                { symbol: '■', text: 'Groups nodes by merchant and frequency cycle' },
              ].map((tip) => (
                <View key={tip.symbol} style={styles.tipRow}>
                  <Text style={[styles.tipSymbol, { color: theme.neonCyan }]}>{tip.symbol}</Text>
                  <Text style={[styles.tipText, { color: theme.textSecondary }]}>{tip.text}</Text>
                </View>
              ))}
            </View>
          )}

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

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
    },
    headingUnderline: {
      height: 2,
      width: 50,
      backgroundColor: theme.neonCyan,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 6,
      marginTop: 6,
      marginBottom: spacing.md,
    },
    subheading: {
      fontSize: typography.sizes.sm,
      color: theme.textSecondary,
      marginBottom: spacing.base,
      lineHeight: 20,
      letterSpacing: 0.3,
    },

    // ── Source chips ───────────────────────────
    sourcesRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.base,
      flexWrap: 'wrap',
    },
    sourceChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.sm,
      borderWidth: 1,
      gap: 6,
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
    },
    sourceChipDot: {
      width: 6,
      height: 6,
      borderRadius: 2,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 4,
      elevation: 4,
    },
    sourceText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1.5,
    },

    // ── Scan card ──────────────────────────────
    scanCard: {
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.xl,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.18)' : theme.cardBorder,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 6,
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

    // ── Idle ───────────────────────────────────
    idleState: { alignItems: 'center' },
    idleTitle: {
      fontSize: 16,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
      marginBottom: spacing.md,
    },
    idleDesc: {
      fontSize: typography.sizes.sm,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 21,
      marginBottom: spacing.xl,
      letterSpacing: 0.3,
    },
    scanBtn: {
      borderWidth: 1.5,
      borderColor: theme.neonCyan,
      borderRadius: radius.sm,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing['2xl'],
      marginBottom: spacing.base,
      width: '100%',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(0,212,255,0.07)' : theme.accentLight,
      shadowColor: theme.neonCyan,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 6,
      overflow: 'hidden',
    },
    scanBtnGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: theme.neonCyan,
      opacity: 0.5,
    },
    scanBtnText: {
      color: theme.neonCyan,
      fontSize: 13,
      fontWeight: '900',
      letterSpacing: 2.5,
    },
    disclaimer: {
      fontSize: 9,
      color: theme.textMuted,
      letterSpacing: 1.5,
      fontWeight: '700',
    },

    // ── Scanning ────────────────────────────────
    scanningState: { alignItems: 'center', paddingVertical: spacing.sm },
    scanningTitle: {
      fontSize: 16,
      fontWeight: '900',
      color: theme.text,
      letterSpacing: 3,
      marginBottom: spacing.base,
    },
    progressTrack: {
      width: '100%',
      height: 4,
      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : theme.backgroundSecondary,
      borderRadius: 2,
      marginBottom: spacing.sm,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 2,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 8,
      elevation: 4,
    },
    progressText: {
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 2,
      marginBottom: spacing.lg,
    },
    logBox: {
      alignSelf: 'stretch',
      backgroundColor: isDark ? 'rgba(2,4,15,0.8)' : theme.backgroundSecondary,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.1)' : theme.cardBorder,
      padding: spacing.md,
      gap: spacing.sm,
    },
    logLine: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 6,
    },
    logCursor: {
      fontSize: 12,
      fontWeight: '900',
      lineHeight: 19,
    },
    logText: {
      fontSize: 10,
      letterSpacing: 0.8,
      fontWeight: '600',
      flex: 1,
      lineHeight: 19,
    },

    // ── Done ────────────────────────────────────
    doneState: { alignItems: 'center' },
    doneSymbol: {
      fontSize: 42,
      fontWeight: '900',
      marginBottom: spacing.md,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 12,
      elevation: 6,
    },
    doneTitle: {
      fontSize: 16,
      fontWeight: '900',
      letterSpacing: 3,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    doneDesc: {
      fontSize: typography.sizes.sm,
      color: theme.textSecondary,
      marginBottom: spacing.lg,
      textAlign: 'center',
      letterSpacing: 0.3,
    },
    foundCard: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      backgroundColor: isDark ? 'rgba(2,4,15,0.8)' : theme.backgroundSecondary,
      borderRadius: radius.sm,
      borderWidth: 1,
      padding: spacing.md,
      marginBottom: spacing.sm,
      gap: spacing.sm,
    },
    foundIcon: {
      width: 40,
      height: 40,
      borderRadius: radius.sm,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    foundName: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    foundCategory: {
      fontSize: 9,
      letterSpacing: 1,
      fontWeight: '600',
    },
    foundPrice: {
      fontSize: 11,
      fontWeight: '900',
      letterSpacing: 0.5,
    },
    rescanBtn: {
      marginTop: spacing.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: theme.neonCyan + '60',
    },
    rescanBtnText: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 2,
    },

    // ── Tips ─────────────────────────────────────
    tipsSection: {
      marginTop: spacing.xl,
      backgroundColor: isDark ? 'rgba(13,18,37,0.95)' : theme.card,
      borderRadius: radius.md,
      padding: spacing.base,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(0,212,255,0.12)' : theme.cardBorder,
    },
    tipsTitle: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.neonCyan,
      letterSpacing: 2.5,
      marginBottom: spacing.md,
    },
    tipRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: spacing.sm,
      gap: 10,
    },
    tipSymbol: { fontSize: 12, fontWeight: '900', lineHeight: 20 },
    tipText: {
      fontSize: typography.sizes.sm,
      lineHeight: 20,
      letterSpacing: 0.2,
      flex: 1,
    },
  });

export default ScanScreen;
