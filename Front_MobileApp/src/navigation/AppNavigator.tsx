import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddTaskScreen } from '../screens/AddTaskScreen';
import { EditTaskScreen } from '../screens/EditTaskScreen';
import { TaskDetailsScreen } from '../screens/TaskDetailsScreen';
import { TasksListScreen } from '../screens/TasksListScreen';
import { COLORS } from '../theme/colors';

export type RootStackParamList = {
  TasksList: undefined;
  AddTask: undefined;
  TaskDetails: { taskId: number };
  EditTask: { taskId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="TasksList"
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.surface,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: COLORS.background },
        }}>
        <Stack.Screen
          name="TasksList"
          component={TasksListScreen}
          options={{ title: 'Tasks List' }}
        />
        <Stack.Screen
          name="AddTask"
          component={AddTaskScreen}
          options={{ title: 'Add New Task' }}
        />
        <Stack.Screen
          name="TaskDetails"
          component={TaskDetailsScreen}
          options={{ title: 'Task Details' }}
        />
        <Stack.Screen
          name="EditTask"
          component={EditTaskScreen}
          options={{ title: 'Edit Task' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
