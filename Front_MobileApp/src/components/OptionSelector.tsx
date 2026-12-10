import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme/colors';

interface OptionSelectorProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  getSelectedColor?: (option: T) => string;
  getSelectedTextColor?: (option: T) => string;
  disabled?: boolean;
}

export function OptionSelector<T extends string>({
  label,
  options,
  value,
  onChange,
  getSelectedColor,
  getSelectedTextColor,
  disabled = false,
}: OptionSelectorProps<T>) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map(option => {
          const isSelected = option === value;
          const selectedBg = getSelectedColor
            ? getSelectedColor(option)
            : COLORS.primary;
          const selectedText = getSelectedTextColor
            ? getSelectedTextColor(option)
            : COLORS.surface;

          return (
            <Pressable
              key={option}
              style={({ pressed }) => [
                styles.option,
                isSelected && {
                  backgroundColor: selectedBg,
                  borderColor: selectedBg,
                },
                pressed && !disabled && styles.optionPressed,
                disabled && styles.optionDisabled,
              ]}
              onPress={() => onChange(option)}
              disabled={disabled}>
              <Text
                style={[
                  styles.optionText,
                  isSelected && { color: selectedText },
                ]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 14,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  optionPressed: {
    opacity: 0.85,
  },
  optionDisabled: {
    opacity: 0.6,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
});
