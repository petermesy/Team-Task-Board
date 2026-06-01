from fastapi import FastAPI, HTTPException, BackgroundTasks, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date

from app.database import DatabaseManager
from app.models.task_types import TaskFactory
from app.models.decorators import TagDecorator, NotesDecorator, AttachmentDecorator
from app.sorting import SortingContext, SortByDueDate, SortByUrgency, SortByAssignee

app = FastAPI(title="Task Management API", version="1.0.0")

# Enable CORS for frontend and other microservices
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate our Singleton database manager
db = DatabaseManager()

# Pre-populate some demo tasks
initial_tasks = [
    {
        "title": "Fix login crash on iOS",
        "description": "App crashes when user attempts to login using Apple ID.",
        "due_date": date.today().isoformat(),
        "priority": "High",
        "assignee": "Abebe",
        "status": "Todo",
        "task_type": "Bug",
        "reproduction_steps": "1. Launch iOS app. 2. Tap 'Sign in with Apple'. 3. Observe crash.",
        "tags": ["iOS", "Crash", "Auth"]
    },
    {
        "title": "Add Dark Mode support",
        "description": "Users should be able to toggle dark mode in settings.",
        "due_date": (datetime.now().date().replace(day=datetime.now().day + 2) if datetime.now().day < 28 else date.today()).isoformat(),
        "priority": "Medium",
        "assignee": "Chala",
        "status": "In Progress",
        "task_type": "Feature",
        "acceptance_criteria": "Given UI toggle, when activated, dashboard switches to dark colors.",
        "notes": "Ensure custom CSS variables are updated."
    },
    {
        "title": "Prepare weekly status deck",
        "description": "Summarize sprint progress for team meeting.",
        "due_date": date.today().isoformat(),
        "priority": "Low",
        "assignee": "Sarah",
        "status": "Todo",
        "task_type": "Personal",
        "personal_notes": "Ask Abebe for the backend metrics.",
        "attachments": ["http://presentation.slides/weekly_deck"]
    }
]

# Helper to load initial tasks
def seed_tasks():
    for t_data in initial_tasks:
        task_type = t_data.get("task_type", "Simple")
        tags = t_data.get("tags")
        notes = t_data.get("notes")
        attachments = t_data.get("attachments")
        
        # Strip decorator and subclass parameters from base creation
        base_args = {k: v for k, v in t_data.items() if k not in ["tags", "notes", "attachments", "task_type"]}
        
        task = TaskFactory.create_task(task_type, **base_args)
        
        # Apply decorators
        if tags:
            task = TagDecorator(task, tags)
        if notes:
            task = NotesDecorator(task, notes)
        if attachments:
            task = AttachmentDecorator(task, attachments)
            
        db.add_task(task)

# Run seeding on startup
@app.on_event("startup")
async def startup_event():
    seed_tasks()

# Pydantic schemas for request validation
class WebhookRequest(BaseModel):
    url: str

class TaskCreateRequest(BaseModel):
    title: str
    description: str
    due_date: str
    priority: str = "Medium"
    assignee: str = "Unassigned"
    status: str = "Todo"
    task_type: str = "Simple"
    
    # Factory fields
    reproduction_steps: Optional[str] = None
    acceptance_criteria: Optional[str] = None
    personal_notes: Optional[str] = None
    
    # Decorator fields
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    attachments: Optional[List[str]] = None

class TaskUpdateRequest(BaseModel):
    title: str
    description: str
    due_date: str
    priority: str
    assignee: str
    status: str
    task_type: str
    
    # Factory fields
    reproduction_steps: Optional[str] = None
    acceptance_criteria: Optional[str] = None
    personal_notes: Optional[str] = None
    
    # Decorator fields
    tags: Optional[List[str]] = None
    notes: Optional[str] = None
    attachments: Optional[List[str]] = None

@app.get("/api/tasks")
def get_tasks(sort_by: Optional[str] = Query(None, description="Sort strategies: due_date, urgency, assignee")):
    all_tasks = db.get_all_tasks()
    
    # Strategy Pattern
    context = SortingContext()
    if sort_by == "due_date":
        context.strategy = SortByDueDate()
    elif sort_by == "urgency":
        context.strategy = SortByUrgency()
    elif sort_by == "assignee":
        context.strategy = SortByAssignee()
        
    sorted_tasks = context.execute_sorting(all_tasks)
    return [task.get_details() for task in sorted_tasks]

@app.get("/api/tasks/upcoming")
def get_upcoming_tasks():
    """
    Finds tasks that are due today or overdue.
    Used by the reminder service.
    """
    all_tasks = db.get_all_tasks()
    upcoming = []
    today = date.today()
    
    for task in all_tasks:
        details = task.get_details()
        due_str = details.get("due_date")
        if due_str:
            try:
                due_date = datetime.strptime(due_str, "%Y-%m-%d").date()
                # If task is incomplete and due date is today or passed (overdue)
                if details.get("status") != "Done" and due_date <= today:
                    upcoming.append(details)
            except ValueError:
                pass
    return upcoming

@app.get("/api/tasks/{task_id}")
def get_task(task_id: int):
    task = db.get_task(task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task.get_details()

@app.post("/api/tasks", status_code=201)
def create_task(req: TaskCreateRequest):
    base_args = {
        "title": req.title,
        "description": req.description,
        "due_date": req.due_date,
        "priority": req.priority,
        "assignee": req.assignee,
        "status": req.status,
        "reproduction_steps": req.reproduction_steps,
        "acceptance_criteria": req.acceptance_criteria,
        "personal_notes": req.personal_notes
    }
    
    # Clean None values so defaults in factory take over
    base_args = {k: v for k, v in base_args.items() if v is not None}
    
    # Factory instantiation
    task = TaskFactory.create_task(req.task_type, **base_args)
    
    # Decorator pattern wrapping
    if req.tags:
        task = TagDecorator(task, req.tags)
    if req.notes:
        task = NotesDecorator(task, req.notes)
    if req.attachments:
        task = AttachmentDecorator(task, req.attachments)
        
    created_task = db.add_task(task)
    return created_task.get_details()

@app.put("/api/tasks/{task_id}")
def update_task(task_id: int, req: TaskUpdateRequest):
    existing = db.get_task(task_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Task not found")
        
    base_args = {
        "title": req.title,
        "description": req.description,
        "due_date": req.due_date,
        "priority": req.priority,
        "assignee": req.assignee,
        "status": req.status,
        "reproduction_steps": req.reproduction_steps,
        "acceptance_criteria": req.acceptance_criteria,
        "personal_notes": req.personal_notes
    }
    base_args = {k: v for k, v in base_args.items() if v is not None}
    
    # Recreate the task structure with new values
    task = TaskFactory.create_task(req.task_type, **base_args)
    
    # Apply updated decorators
    if req.tags:
        task = TagDecorator(task, req.tags)
    if req.notes:
        task = NotesDecorator(task, req.notes)
    if req.attachments:
        task = AttachmentDecorator(task, req.attachments)
        
    updated = db.update_task(task_id, task)
    return updated.get_details()

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int):
    deleted = db.delete_task(task_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully", "task": deleted.get_details()}

@app.post("/api/webhooks/register")
def register_webhook(req: WebhookRequest):
    webhooks = db.register_webhook(req.url)
    return {"message": "Webhook registered successfully", "active_webhooks": webhooks}

@app.get("/api/webhooks")
def get_webhooks():
    return db.get_webhooks()
