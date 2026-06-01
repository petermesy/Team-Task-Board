const fs = require('fs');
const path = require('path');

// Base Observer Interface (Logical contract, since JS doesn't have interfaces)
class NotificationObserver {
  update(task, eventType) {
    throw new Error("Method 'update(task, eventType)' must be implemented.");
  }
}

// Concrete Observer 1: Console Logger
class ConsoleAlertObserver extends NotificationObserver {
  update(task, eventType) {
    const timeStamp = new Date().toISOString();
    console.log(`\x1b[33m[REMINDER-CONSOLE] [${timeStamp}] [Event: ${eventType}] TASK ALERT:\x1b[0m`, {
      id: task.id,
      title: task.title,
      dueDate: task.due_date,
      assignee: task.assignee,
      priority: task.priority
    });
  }
}

// Concrete Observer 2: File Logger (appends alerts to reminders.log)
class FileAlertObserver extends NotificationObserver {
  constructor() {
    super();
    this.logFilePath = path.join(__dirname, 'reminders.log');
  }

  update(task, eventType) {
    const timeStamp = new Date().toISOString();
    const logMessage = `[${timeStamp}] [Event: ${eventType}] Task ID: ${task.id} | Title: "${task.title}" | Due Date: ${task.due_date} | Priority: ${task.priority} | Assignee: ${task.assignee}\n`;
    
    fs.appendFile(this.logFilePath, logMessage, (err) => {
      if (err) {
        console.error("Failed to write to reminders.log:", err);
      }
    });
  }
}

// Concrete Observer 3: Mock Email Notifier
class EmailAlertObserver extends NotificationObserver {
  update(task, eventType) {
    const timeStamp = new Date().toISOString();
    if (task.assignee && task.assignee !== 'Unassigned') {
      console.log(`\x1b[36m[REMINDER-EMAIL] [${timeStamp}] Mock Email sent to ${task.assignee.toLowerCase()}@team.com regarding approaching deadline for: "${task.title}" (Due: ${task.due_date})\x1b[0m`);
    } else {
      console.log(`\x1b[35m[REMINDER-EMAIL] [${timeStamp}] Task "${task.title}" is unassigned. Broadcasted alert to team leads.\x1b[0m`);
    }
  }
}

// Subject: Manages observers and triggers notifications
class AlertSubject {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
      console.log(`Subscribed logger: ${observer.constructor.name}`);
    }
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter(obs => obs !== observer);
    console.log(`Unsubscribed logger: ${observer.constructor.name}`);
  }

  notify(task, eventType = "deadline_warning") {
    this.observers.forEach(observer => {
      try {
        observer.update(task, eventType);
      } catch (err) {
        console.error(`Error in observer ${observer.constructor.name}:`, err);
      }
    });
  }
}

module.exports = {
  AlertSubject,
  ConsoleAlertObserver,
  FileAlertObserver,
  EmailAlertObserver
};
