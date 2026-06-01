const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { 
  AlertSubject, 
  ConsoleAlertObserver, 
  FileAlertObserver, 
  EmailAlertObserver 
} = require('./observer');

const app = express();
const PORT = process.env.PORT || 3002;
const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

app.use(cors());
app.use(express.json());

// Initialize internal Observer pattern subject and subscribe the observers
const notifier = new AlertSubject();
const consoleObs = new ConsoleAlertObserver();
const fileObs = new FileAlertObserver();
const emailObs = new EmailAlertObserver();

notifier.subscribe(consoleObs);
notifier.subscribe(fileObs);
notifier.subscribe(emailObs);

// Keep track of tasks we've alerted on during the current run to prevent spamming
const notifiedTaskIds = new Set();

// 1. Webhook endpoint (Observer callback)
// The FastAPI backend calls this URL when tasks change
app.post('/api/reminder', (req, res) => {
  const { event, task } = req.body;
  console.log(`[REMINDER-SERVICE] Received webhook event: "${event}" for task ID ${task.id}`);
  
  if (event === 'task_created' || event === 'task_updated') {
    // Check if the task is due today or overdue, and status is not Done
    const todayStr = new Date().toISOString().split('T')[0];
    if (task.status !== 'Done' && task.due_date && task.due_date <= todayStr) {
      notifier.notify(task, `realtime_alert_(${event})`);
      notifiedTaskIds.add(task.id);
    }
  } else if (event === 'task_deleted') {
    notifiedTaskIds.delete(task.id);
  }
  
  res.status(200).json({ status: 'success' });
});

// 2. Periodic poll for upcoming/overdue tasks
async function checkDeadlines() {
  try {
    const response = await axios.get(`${BACKEND_URL}/api/tasks/upcoming`);
    const upcomingTasks = response.data;
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    upcomingTasks.forEach(task => {
      // Check if we already alerted on this task in this run
      // And check that it is due today or overdue and not completed
      if (!notifiedTaskIds.has(task.id)) {
        notifier.notify(task, "approaching_deadline_poll");
        notifiedTaskIds.add(task.id);
      }
    });
    
    // Cleanup completed/removed tasks from notification tracker
    // If a task is no longer in the upcoming list and it was done/removed
    // we can reset it so it can be re-notified if updated later
    for (const id of notifiedTaskIds) {
      const stillUpcoming = upcomingTasks.some(t => t.id === id);
      if (!stillUpcoming) {
        notifiedTaskIds.delete(id);
      }
    }
  } catch (error) {
    console.error("[REMINDER-SERVICE] Error polling backend for deadlines:", error.message);
  }
}

// 3. Register webhook with FastAPI backend
async function registerWebhook() {
  const webhookUrl = `http://127.0.0.1:${PORT}/api/reminder`;
  try {
    await axios.post(`${BACKEND_URL}/api/webhooks/register`, { url: webhookUrl });
    console.log(`[REMINDER-SERVICE] Successfully registered webhook url: ${webhookUrl}`);
  } catch (error) {
    console.log(`[REMINDER-SERVICE] Backend API not available yet at ${BACKEND_URL}. Retrying registration in 5 seconds...`);
    setTimeout(registerWebhook, 5000);
  }
}

app.listen(PORT, () => {
  console.log(`[REMINDER-SERVICE] Service is running on http://127.0.0.1:${PORT}`);
  
  // Register webhook with Python backend
  registerWebhook();
  
  // Poll backend for upcoming deadlines every 15 seconds
  setInterval(checkDeadlines, 15000);
  
  // Initial check after startup (wait 3s for backend to load)
  setTimeout(checkDeadlines, 3000);
});
