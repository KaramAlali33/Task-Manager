import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getApiErrorMessage } from '../api/apiClient';
import { deleteTask, getTaskById } from '../api/taskApi';
import { PriorityBadge, StatusBadge } from '../components/TaskBadges';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS } from '../theme/colors';
import { TaskItem, TaskPriority } from '../types/task';
import { formatDateForDisplay } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetails'>;

const PRIORITY_ACCENT: Record<TaskPriority, string> = {
  Low: COLORS.priorityLow,
  Medium: COLORS.priorityMedium,
  High: COLORS.priorityHigh,
};

export function TaskDetailsScreen({ route, navigation }: Props) {
  const { taskId } = route.params;
  const [task, setTask] = useState<TaskItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const loadTask = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getTaskById(taskId);
      setTask(data);
    } catch (error) {
      Alert.alert(
        'Error',
        getApiErrorMessage(error, 'Failed to load task details.'),
      );
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask]),
  );

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteTask(taskId);
              Alert.alert('Success', 'Task deleted successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch (error) {
              Alert.alert(
                'Error',
                getApiErrorMessage(error, 'Failed to delete task.'),
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading task details...</Text>
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFoundText}>Task not found.</Text>
        <Pressable
          style={({ pressed }) => [
            styles.retryButton,
            pressed && styles.editButtonPressed,
          ]}
          onPress={loadTask}>
          <Text style={styles.buttonText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const accentColor = PRIORITY_ACCENT[task.priority] ?? COLORS.priorityMedium;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}>
      <View style={[styles.card, { borderTopColor: accentColor }]}>
        <View style={styles.topRow}>
          <View style={styles.idPill}>
            <Text style={styles.idPillText}>Task #{task.taskId}</Text>
          </View>
        </View>

        <Text style={styles.title}>{task.title}</Text>

        <View style={styles.badgeRow}>
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.sectionLabel}>Due Date</Text>
          <Text style={styles.sectionValue}>
            {formatDateForDisplay(task.dueDate)}
          </Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.sectionValue}>
            {task.description?.trim() ? task.description : 'No description'}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.editButtonPressed,
          ]}
          onPress={() =>
            navigation.navigate('EditTask', { taskId: task.taskId })
          }
          disabled={deleting}>
          <Text style={styles.buttonText}>Edit Task</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deleteButtonPressed,
            deleting && styles.buttonDisabled,
          ]}
          onPress={handleDelete}
          disabled={deleting}>
          {deleting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.buttonText}>Delete Task</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 5,
    padding: 18,
    elevation: 3,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  topRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  idPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  idPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
    lineHeight: 29,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  infoBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  sectionValue: {
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  editButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },
  editButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  deleteButton: {
    backgroundColor: COLORS.delete,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButtonPressed: {
    opacity: 0.85,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 24,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  notFoundText: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
