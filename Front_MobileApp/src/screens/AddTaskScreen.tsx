import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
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
import { createTask } from '../api/taskApi';
import { OptionSelector } from '../components/OptionSelector';
import { RootStackParamList } from '../navigation/AppNavigator';
import { COLORS } from '../theme/colors';
import { TaskPriority } from '../types/task';
import { isValidDateInput } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'AddTask'>;

const PRIORITIES: readonly TaskPriority[] = ['Low', 'Medium', 'High'];

const getPriorityColor = (option: TaskPriority) => {
  if (option === 'Low') {
    return COLORS.priorityLow;
  }
  if (option === 'High') {
    return COLORS.priorityHigh;
  }
  return COLORS.priorityMedium;
};

export function AddTaskScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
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
      await createTask({
        title: trimmedTitle,
        description: description.trim() ? description.trim() : null,
        dueDate: dueDate.trim() ? dueDate.trim() : null,
        priority,
        status: 'Pending',
      });

      Alert.alert('Success', 'Task created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Failed to create task.');
      setValidationError(msg);
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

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

        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && !submitting && styles.saveButtonPressed,
            submitting && styles.buttonDisabled,
          ]}
          onPress={handleSave}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.saveButtonText}>Save</Text>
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
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonPressed: {
    backgroundColor: COLORS.primaryDark,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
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
});
