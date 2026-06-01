import threading
import requests
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("DatabaseManager")

class DatabaseManager:
    """
    Singleton database manager class that holds the state of tasks and webhooks.
    """
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super(DatabaseManager, cls).__new__(cls)
                cls._instance._init_db()
        return cls._instance

    def _init_db(self):
        self.tasks = {}       # id -> task_object
        self.webhooks = set()  # set of webhook URLs (Observer pattern)
        self.task_counter = 1
        logger.info("DatabaseManager initialized as a Singleton instance.")

    def get_all_tasks(self):
        return list(self.tasks.values())

    def get_task(self, task_id: int):
        return self.tasks.get(task_id)

    def add_task(self, task):
        task.id = self.task_counter
        self.tasks[self.task_counter] = task
        self.task_counter += 1
        self.notify_observers("task_created", task.get_details())
        return task

    def update_task(self, task_id: int, updated_task):
        if task_id in self.tasks:
            updated_task.id = task_id
            self.tasks[task_id] = updated_task
            self.notify_observers("task_updated", updated_task.get_details())
            return updated_task
        return None

    def delete_task(self, task_id: int):
        if task_id in self.tasks:
            deleted_task = self.tasks.pop(task_id)
            self.notify_observers("task_deleted", deleted_task.get_details())
            return deleted_task
        return None

    def register_webhook(self, url: str):
        self.webhooks.add(url)
        logger.info(f"Registered webhook observer: {url}")
        return list(self.webhooks)

    def get_webhooks(self):
        return list(self.webhooks)

    def notify_observers(self, event_type: str, task_data: dict):
        """
        Notify all registered webhooks (Observers) about changes (Subject notifies Observers).
        """
        payload = {
            "event": event_type,
            "task": task_data
        }
        
        def send_notification():
            for webhook_url in list(self.webhooks):
                try:
                    logger.info(f"Notifying observer {webhook_url} of event {event_type}")
                    # Timeout after 2 seconds to avoid blocking the main server
                    requests.post(webhook_url, json=payload, timeout=2.0)
                except Exception as e:
                    logger.error(f"Failed to notify observer {webhook_url}: {e}")

        # Execute in a separate thread so it doesn't block the HTTP request
        threading.Thread(target=send_notification, daemon=True).start()
