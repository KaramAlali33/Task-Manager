/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { formatDateForDisplay, isValidDateInput } from '../src/utils/dateUtils';

jest.mock('../src/api/taskApi', () => ({
  getTasks: jest.fn().mockResolvedValue([
    {
      taskId: 1,
      title: 'Sample Task',
      description: 'Test description',
      dueDate: '2026-12-10T00:00:00',
      priority: 'Medium',
      status: 'Pending',
    },
  ]),
  getTaskById: jest.fn(),
  createTask: jest.fn(),
  updateTask: jest.fn(),
  deleteTask: jest.fn(),
}));

test('renders App correctly', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(<App />);
  });
});

test('dateUtils formats and validates dates correctly', () => {
  expect(formatDateForDisplay(null)).toBe('No due date');
  expect(formatDateForDisplay('2026-12-10T00:00:00')).toBe('2026-12-10');
  expect(isValidDateInput('')).toBe(true);
  expect(isValidDateInput('2026-12-10')).toBe(true);
  expect(isValidDateInput('2026-13-40')).toBe(false);
  expect(isValidDateInput('12/10/2026')).toBe(false);
});
