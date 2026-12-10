import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getApiErrorMessage } from '../api/apiClient';
import { getTasks } from '../api/taskApi';
import { PriorityBadge, StatusBadge } from '../components/TaskBadges';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS } from '../theme/colors';
import { TaskItem, TaskPriority } from '../types/task';
import { formatDateForDisplay } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'TasksList'>;

const PRIORITY_ACCENT: Record<TaskPriority, string> = {
  Low: COLORS.priorityLow,
  Medium: COLORS.priorityMedium,
  High: COLORS.priorityHigh,
};

export function TasksListScreen({ navigation }: Props) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadTasks = useCallback(async (isRefresh = false) => {
    try {
      setErrorMessage(null);
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to load tasks.');
      setErrorMessage(msg);
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTasks(false);
    }, [loadTasks]),
  );

  const stats = useMemo(() => {
    const completed = tasks.filter(t => t.status === 'Completed').length;
    const pending = tasks.length - completed;
    return { total: tasks.length, pending, completed };
  }, [tasks]);

  const renderTaskItem = ({ item }: { item: TaskItem }) => {
    const accentColor = PRIORITY_ACCENT[item.priority] ?? COLORS.priorityMedium;
    const isCompleted = item.status === 'Completed';

    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          { borderLeftColor: accentColor },
          pressed && styles.cardPressed,
        ]}
        onPress={() =>
          navigation.navigate('TaskDetails', { taskId: item.taskId })
        }>
        <View style={styles.cardHeader}>
          <View style={styles.idPill}>
            <Text style={styles.idPillText}>#{item.taskId}</Text>
          </View>
          <View style={styles.dueChip}>
            <Text style={styles.dueChipText}>
              Due: {formatDateForDisplay(item.dueDate)}
            </Text>
          </View>
        </View>

        <View style={styles.titleRow}>
          <Text
            style={[
              styles.cardTitle,
              isCompleted && styles.cardTitleCompleted,
            ]}
            numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.chevron}>›</Text>
        </View>

        {item.description?.trim() ? (
          <Text style={styles.description} numberOfLines={2}>
            {item.description.trim()}
          </Text>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.badgeRow}>
            <PriorityBadge priority={item.priority} />
            <StatusBadge status={item.status} />
          </View>
          <Text style={styles.viewLink}>Details</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryChip}>
          <Text style={[styles.summaryValue, { color: COLORS.primary }]}>
            {stats.total}
          </Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryChip}>
          <Text style={[styles.summaryValue, { color: COLORS.statusPending }]}>
            {stats.pending}
          </Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>
        <View style={styles.summaryChip}>
          <Text
            style={[styles.summaryValue, { color: COLORS.statusCompleted }]}>
            {stats.completed}
          </Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      <View style={styles.topActions}>
        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
          onPress={() => navigation.navigate('AddTask')}>
          <Text style={styles.addButtonText}>+ Add Task</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.refreshLink,
            pressed && styles.refreshLinkPressed,
          ]}
          onPress={() => loadTasks(true)}>
          <Text style={styles.refreshLinkText}>Refresh</Text>
        </Pressable>
      </View>

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMessage}</Text>
        </View>
      ) : null}

      {loading && tasks.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading tasks...</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={item => String(item.taskId)}
          renderItem={renderTaskItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            tasks.length === 0 ? styles.emptyContainer : styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadTasks(true)}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>No tasks yet</Text>
              <Text style={styles.emptySubtitle}>
                Tap "+ Add Task" or "+" to create your first task.
              </Text>
            </View>
          }
        />
      )}

      <Pressable
        style={({ pressed }) => [
          styles.fab,
          pressed && styles.fabPressed,
        ]}
        onPress={() => navigation.navigate('AddTask')}
        accessibilityLabel="Add Task">
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  summaryChip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    alignItems: 'center',
    elevation: 1,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  addButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
  },
  addButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '700',
  },
  refreshLink: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  refreshLinkPressed: {
    backgroundColor: COLORS.primaryLight,
  },
  refreshLinkText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  errorBanner: {
    backgroundColor: COLORS.priorityHighLight,
    borderColor: COLORS.error,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorBannerText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 88,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 88,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardPressed: {
    transform: [{ scale: 0.99 }],
    backgroundColor: COLORS.background,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  idPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  idPillText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  dueChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  dueChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 23,
  },
  cardTitleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  chevron: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  description: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: 6,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  viewLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.accent,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  fabPressed: {
    backgroundColor: COLORS.accentDark,
    transform: [{ scale: 0.96 }],
  },
  fabText: {
    color: COLORS.surface,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 30,
  },
});
