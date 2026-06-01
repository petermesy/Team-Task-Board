# 📋 Task/To-Do Manager for Teams

A fully decoupled, modular, and component-based software system demonstrating strict architectural separation, multi-platform integrations, and object-oriented design patterns.

---

## 🏗️ System Architecture

This project consists of **three (3) independent subsystems** communicating via standard protocols:

```mermaid
graph TD
    UI[Next.js Task Board UI<br/>Port 3000] -- REST API --> API[FastAPI Task API<br/>Port 8000]
    API -- Webhook/Observer Notifications --> RS[Node.js Reminder Service<br/>Port 3002]
    RS -- Polls Upcoming --> API
```

1. **Task Board UI (Next.js & TypeScript)**: An interactive frontend interface displaying columns for task states (`Todo`, `In Progress`, `Done`), filtering systems, and details for different task types. Uses vanilla CSS for styling.
2. **Task Management API (Python & FastAPI)**: Handles task logic, statuses, sorting, and registers observers. It persists data in-memory during execution.
3. **Deadline Reminder Service (Node.js & Express)**: A background worker service that registers as an Observer of task changes and periodically checks for approaching deadlines to log console/file/email notifications.

---

## 🎨 Implementation of Design Patterns (5)

This system implements five structural, creational, and behavioral design patterns to solve architectural decoupling and extensibility challenges:

### 1. **Singleton Pattern**
- **Location**: `backend-api/app/database.py` (`DatabaseManager` class)
- **Role**: Coordinates in-memory storage of tasks and observers, guaranteeing that only one instance of the database manager exists to ensure state consistency across the application.

### 2. **Factory Method Pattern**
- **Location**: `backend-api/app/models/task_types.py` (`TaskFactory` class)
- **Role**: Instantiates specific task types (`BugTask`, `FeatureTask`, `PersonalTask`) based on user selection, applying custom business logic and defaults (e.g. `BugTask` defaults to High priority and enforces `reproduction_steps`).

### 3. **Decorator Pattern**
- **Location**: `backend-api/app/models/decorators.py` (`TaskDecorator`, `TagDecorator`, `NotesDecorator`, `AttachmentDecorator`)
- **Role**: Dynamically wraps a task object to attach additional properties (like tags, attachments, or quick notes) at runtime without altering the baseline class definitions.

### 4. **Strategy Pattern**
- **Location**: `backend-api/app/sorting.py` (`SortingStrategy`, `SortByDueDate`, `SortByUrgency`, `SortByAssignee`)
- **Role**: Encapsulates different task sorting algorithms, allowing the client to swap sorting criteria dynamically via query parameters (`?sort_by=urgency`).

### 5. **Observer Pattern**
- **Location**:
  - *Inter-component*: The Python API (Subject) allows the Node.js Reminder Service (Observer) to register its webhook URL. When tasks change, all registered webhook observers receive POST notifications.
  - *Intra-component*: `reminder-service/observer.js` (`AlertSubject` and subclasses). The Express reminder service manages local observers (`ConsoleAlertObserver`, `FileAlertObserver`, `EmailAlertObserver`) that execute specific actions when a deadline approaches.

---

## 🚀 Easy Setup Guide

### System Requirements
- Node.js (v18 or higher)
- Python (3.9 or higher)

### Setup & Run (Automatic)
We have provided a PowerShell script to start all services simultaneously:
1. Open a PowerShell terminal in the project directory.
2. Run:
   ```powershell
   ./run-all.ps1
   ```
3. Open `http://localhost:3000` in your web browser.

---

### Setup & Run (Manual)

If you prefer to run each component in separate terminals:

#### 1. Task Management API (Python)
```bash
cd backend-api
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
*API is accessible at `http://localhost:8000` with interactive Swagger docs at `http://localhost:8000/docs`.*

#### 2. Deadline Reminder Service (Node.js)
```bash
cd reminder-service
npm install
npm start
```
*Reminder Service runs on `http://localhost:3002`.*

#### 3. Task Board UI (Next.js)
```bash
cd frontend
npm install
npm run dev
```
*Web dashboard is accessible at `http://localhost:3000`.*
