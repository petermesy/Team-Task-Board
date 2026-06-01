from typing import Dict, Any
from app.models.base import TaskComponent

class SimpleTask(TaskComponent):
    """
    A concrete implementation of the TaskComponent representing a baseline task.
    """
    def __init__(self, id: int = None, title: str = "", description: str = "", 
                 due_date: str = "", priority: str = "Medium", assignee: str = "Unassigned", 
                 status: str = "Todo", task_type: str = "General"):
        self.id = id
        self.title = title
        self.description = description
        self.due_date = due_date
        self.priority = priority
        self.assignee = assignee
        self.status = status
        self.task_type = task_type

    def get_details(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "due_date": self.due_date,
            "priority": self.priority,
            "assignee": self.assignee,
            "status": self.status,
            "task_type": self.task_type
        }

class BugTask(SimpleTask):
    """
    A task specifically representing a bug, which requires reproduction steps.
    """
    def __init__(self, reproduction_steps: str = "None provided", **kwargs):
        # Default priority for bugs is High unless specified
        kwargs.setdefault("priority", "High")
        kwargs["task_type"] = "Bug"
        super().__init__(**kwargs)
        self.reproduction_steps = reproduction_steps

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["reproduction_steps"] = self.reproduction_steps
        return details

class FeatureTask(SimpleTask):
    """
    A task representing a feature, which requires acceptance criteria.
    """
    def __init__(self, acceptance_criteria: str = "None provided", **kwargs):
        # Default priority for features is Medium unless specified
        kwargs.setdefault("priority", "Medium")
        kwargs["task_type"] = "Feature"
        super().__init__(**kwargs)
        self.acceptance_criteria = acceptance_criteria

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["acceptance_criteria"] = self.acceptance_criteria
        return details

class PersonalTask(SimpleTask):
    """
    A task representing personal development or administrative chores.
    """
    def __init__(self, personal_notes: str = "", **kwargs):
        # Default priority for personal tasks is Low unless specified
        kwargs.setdefault("priority", "Low")
        kwargs["task_type"] = "Personal"
        super().__init__(**kwargs)
        self.personal_notes = personal_notes

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["personal_notes"] = self.personal_notes
        return details

class TaskFactory:
    """
    Factory class responsible for instantiation of specific task objects.
    """
    @staticmethod
    def create_task(task_type: str, **kwargs) -> SimpleTask:
        task_type_lower = task_type.lower()
        if task_type_lower == "bug":
            reproduction_steps = kwargs.pop("reproduction_steps", "No reproduction steps provided.")
            return BugTask(reproduction_steps=reproduction_steps, **kwargs)
        elif task_type_lower == "feature":
            acceptance_criteria = kwargs.pop("acceptance_criteria", "No acceptance criteria provided.")
            return FeatureTask(acceptance_criteria=acceptance_criteria, **kwargs)
        elif task_type_lower == "personal":
            personal_notes = kwargs.pop("personal_notes", "")
            return PersonalTask(personal_notes=personal_notes, **kwargs)
        else:
            # Default to standard task
            return SimpleTask(**kwargs)
