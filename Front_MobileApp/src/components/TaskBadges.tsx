import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';
import { TaskPriority, TaskStatus } from '../types/task';

const PRIORITY_STYLES: Record<
  TaskPriority,
  { bg: string; border: string; dot: string; text: string }
> = {
  Low: {
    bg: COLORS.priorityLowLight,
    border: COLORS.priorityLow,
    dot: COLORS.priorityLow,
    text: COLORS.priorityLow,
  },
  Medium: {
    bg: COLORS.priorityMediumLight,
    border: COLORS.priorityMedium,
    dot: COLORS.priorityMedium,
    text: COLORS.priorityMedium,
  },
  High: {
    bg: COLORS.priorityHighLight,
    border: COLORS.priorityHigh,
    dot: COLORS.priorityHigh,
    text: COLORS.priorityHigh,
  },
};

const STATUS_STYLES: Record<
  TaskStatus,
  { bg: string; border: string; dot: string; text: string }
> = {
  Pending: {
    bg: COLORS.statusPendingLight,
    border: COLORS.statusPending,
    dot: COLORS.statusPending,
    text: COLORS.statusPending,
  },
  Completed: {
    bg: COLORS.statusCompletedLight,
    border: COLORS.statusCompleted,
    dot: COLORS.statusCompleted,
    text: COLORS.statusCompleted,
  },
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const palette = PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.Medium;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}>
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.badgeText, { color: palette.text }]}>
        {priority}
      </Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  const palette = STATUS_STYLES[status] ?? STATUS_STYLES.Pending;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}>
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.badgeText, { color: palette.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
