const API_BASE_URL = 'http://127.0.0.1:8000/api';

export interface Task {
  id: number;
  title: string;
  description: string;
  due_date: string;
  priority: string;
  assignee: string;
  status: string;
  task_type: string;
  // Subclass specific fields
  reproduction_steps?: string;
  acceptance_criteria?: string;
  personal_notes?: string;
  // Decorated fields
  tags?: string[];
  notes?: string;
  attachments?: string[];
}

export interface TaskCreatePayload {
  title: string;
  description: string;
  due_date: string;
  priority: string;
  assignee: string;
  status: string;
  task_type: string;
  reproduction_steps?: string;
  acceptance_criteria?: string;
  personal_notes?: string;
  tags?: string[];
  notes?: string;
  attachments?: string[];
}

export const apiService = {
  async getTasks(sortBy?: string): Promise<Task[]> {
    const url = new URL(`${API_BASE_URL}/tasks`);
    if (sortBy) {
      url.searchParams.append('sort_by', sortBy);
    }
    const res = await fetch(url.toString(), { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Failed to fetch tasks');
    }
    return res.json();
  },

  async getTask(taskId: number): Promise<Task> {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`Failed to fetch task ${taskId}`);
    }
    return res.json();
  },

  async createTask(payload: TaskCreatePayload): Promise<Task> {
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error('Failed to create task');
    }
    return res.json();
  },

  async updateTask(taskId: number, payload: TaskCreatePayload): Promise<Task> {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Failed to update task ${taskId}`);
    }
    return res.json();
  },

  async deleteTask(taskId: number): Promise<{ message: string; task: Task }> {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      throw new Error(`Failed to delete task ${taskId}`);
    }
    return res.json();
  },

  async getWebhooks(): Promise<string[]> {
    const res = await fetch(`${API_BASE_URL}/webhooks`, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Failed to fetch webhooks');
    }
    return res.json();
  }
};
