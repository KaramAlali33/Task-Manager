# Task Manager

Task Manager is a full-stack mobile task management application built with an Oracle Database backend, an ASP.NET Core Web API, and a React Native (Expo) mobile client.

## Architecture and Stack

- **Database:** Oracle Database (`TASKS` table, `TASKS_SEQ` sequence, and `TASK_PACKAGE` PL/SQL package)
- **Backend API:** ASP.NET Core (`.NET 9.0`) with Dapper and `Oracle.ManagedDataAccess.Core`
- **Mobile App:** React Native (`0.88.1`) with Expo (`SDK 58`), TypeScript, React Navigation, and Axios

## Project Structure

```text
TaskManager/
├── TaskManager.sln
├── TaskManager.Core/       # Entities, request models, repository and service interfaces
├── TaskManager.Infra/      # Oracle DbContext, OracleDynamicParameters, repositories, services
├── TaskManager.API/        # REST controllers, Swagger UI, configuration
└── Front_MobileApp/        # React Native (Expo) mobile application
```

## Database Overview

- **Table:** `TASKS` (`TASK_ID`, `TITLE`, `DESCRIPTION`, `DUE_DATE`, `PRIORITY`, `STATUS`)
- **Constraints:**
  - `PRIORITY`: `Low`, `Medium`, `High`
  - `STATUS`: `Pending`, `Completed`
- **PL/SQL Package (`TASK_PACKAGE`):**
  - `GET_ALL_TASKS`
  - `GET_TASK_BY_ID`
  - `ADD_TASK`
  - `UPDATE_TASK`
  - `DELETE_TASK`

## Web API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Retrieve all tasks |
| `GET` | `/api/tasks/{id}` | Retrieve a task by ID |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/{id}` | Update an existing task |
| `DELETE` | `/api/tasks/{id}` | Delete a task |

Swagger UI is available in Development at `/swagger`.

## Mobile Application Screens

1. **Tasks List:** Displays all tasks using `FlatList` with title, due date, priority, status, pull-to-refresh, and summary counters.
2. **Add New Task:** Form with `TextInput` fields, priority selection, validation, and Save/Cancel actions.
3. **Task Details:** Displays full task details with Edit and Delete actions.
4. **Edit Task:** Allows updating task details and changing status between `Pending` and `Completed`.

## Running the Project

### 1. Backend API

Update `ConnectionStrings:DBConnectionString` in `TaskManager.API/appsettings.json` if needed, then run:

```powershell
dotnet run --project TaskManager.API/TaskManager.API.csproj --launch-profile http
```

### 2. Mobile App (Expo)

```powershell
cd Front_MobileApp
npm install
npx expo start
```

For physical devices behind a firewall, use tunnel mode:

```powershell
npm run start:tunnel
```
