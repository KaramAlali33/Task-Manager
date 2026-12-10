import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { getApiErrorMessage } from '../api/apiClient';
import { getTaskById, updateTask } from '../api/taskApi';
import { OptionSelector } from '../components/OptionSelector';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS } from '../theme/colors';
import { TaskPriority, TaskStatus } from '../types/task';
import { isValidDateInput } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'EditTask'>;

const PRIORITIES: readonly TaskPriority[] = ['Low', 'Medium', 'High'];
const STATUSES: readonly TaskStatus[] = ['Pending', 'Completed'];

const getPriorityColor = (option: TaskPriority) => {
  if (option === 'Low') {
    return COLORS.priorityLow;
  }
  if (option === 'High') {
    return COLORS.priorityHigh;
  }
  return COLORS.priorityMedium;
};

const getStatusColor = (option: TaskStatus) =>
  option === 'Completed' ? COLORS.statusCompleted : COLORS.statusPending;

export function EditTaskScreen({ route, navigation }: Props) {
  const { taskId } = route.params;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Pending');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadExistingTask = async () => {
      try {
        setLoading(true);
        const task = await getTaskById(taskId);
        if (!active) {
          return;
        }
        setTitle(task.title);
        setDescription(task.description ?? '');
        setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
        setPriority(task.priority);
        setStatus(task.status);
      } catch (error) {
        if (active) {
          Alert.alert(
            'Error',
            getApiErrorMessage(error, 'Failed to load task for editing.'),
            [{ text: 'OK', onPress: () => navigation.goBack() }],
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadExistingTask();
    return () => {
      active = false;
    };
  }, [navigation, taskId]);

  const handleUpdate = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      const msg = 'Task title is required.';
      setValidationError(msg);
      Alert.alert('Validation Error', msg);
      return;
    }

    if (!isValidDateInput(dueDate)) {
      const msg =
        'Please enter Due Date in YYYY-MM-DD format (e.g. 2026-12-20).';
      setValidationError(msg);
      Alert.alert('Validation Error', msg);
      return;
    }

    try {
      setValidationError(null);
      setSubmitting(true);
      await updateTask(taskId, {
        title: trimmedTitle,
        description: description.trim() ? description.trim() : null,
        dueDate: dueDate.trim() ? dueDate.trim() : null,
        priority,
        status,
      });

      Alert.alert('Success', 'Task updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to update task.');
      setValidationError(msg);
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading task...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        {validationError ? (
          <Text style={styles.errorText}>{validationError}</Text>
        ) : null}

        <Text style={styles.label}>Task Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter task title"
          placeholderTextColor={COLORS.textSecondary}
          value={title}
          onChangeText={value => {
            setTitle(value);
            if (validationError) {
              setValidationError(null);
            }
          }}
          maxLength={100}
          editable={!submitting}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter description (optional)"
          placeholderTextColor={COLORS.textSecondary}
          value={description}
          onChangeText={setDescription}
          maxLength={500}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!submitting}
        />

        <Text style={styles.label}>Due Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 2026-12-20"
          placeholderTextColor={COLORS.textSecondary}
          value={dueDate}
          onChangeText={value => {
            setDueDate(value);
            if (validationError) {
              setValidationError(null);
            }
          }}
          autoCapitalize="none"
          editable={!submitting}
        />

        <OptionSelector
          label="Priority"
          options={PRIORITIES}
          value={priority}
          onChange={setPriority}
          getSelectedColor={getPriorityColor}
          getSelectedTextColor={opt =>
            opt === 'Medium' ? COLORS.textPrimary : COLORS.surface
          }
          disabled={submitting}
        />

        <OptionSelector
          label="Status"
          options={STATUSES}
          value={status}
          onChange={setStatus}
          getSelectedColor={getStatusColor}
          disabled={submitting}
        />

        <Pressable
          style={({ pressed }) => [
            styles.updateButton,
            pressed && !submitting && styles.updateButtonPressed,
            submitting && styles.buttonDisabled,
          ]}
          onPress={handleUpdate}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.updateButtonText}>Update</Text>
          )}
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.cancelButtonPressed,
          ]}
          onPress={() => navigation.goBack()}
          disabled={submitting}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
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
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    elevation: 2,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  textArea: {
    minHeight: 96,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 22,
  },
  updateButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  updateButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cancelBorder,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonPressed: {
    backgroundColor: COLORS.background,
  },
  cancelButtonText: {
    color: COLORS.cancelText,
    fontSize: 16,
    fontWeight: '600',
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
});
