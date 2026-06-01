from typing import Dict, Any, List
from app.models.base import TaskComponent

class TaskDecorator(TaskComponent):
    """
    The base Decorator class follows the same interface as the other task components.
    Its primary purpose is to define the wrapping interface for all concrete decorators.
    """
    def __init__(self, task: TaskComponent):
        self._task = task

    @property
    def id(self) -> int:
        return self._task.id

    @id.setter
    def id(self, value: int):
        self._task.id = value

    @property
    def title(self) -> str:
        return self._task.title

    @property
    def description(self) -> str:
        return self._task.description

    @property
    def due_date(self) -> str:
        return self._task.due_date

    @property
    def priority(self) -> str:
        return self._task.priority

    @property
    def assignee(self) -> str:
        return self._task.assignee

    @property
    def status(self) -> str:
        return self._task.status

    @status.setter
    def status(self, value: str):
        self._task.status = value

    @property
    def task_type(self) -> str:
        return self._task.task_type

    def get_details(self) -> Dict[str, Any]:
        return self._task.get_details()

class TagDecorator(TaskDecorator):
    """
    Concrete Decorator that adds a list of tags to the task details.
    """
    def __init__(self, task: TaskComponent, tags: List[str]):
        super().__init__(task)
        self.tags = tags

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["tags"] = self.tags
        return details

class NotesDecorator(TaskDecorator):
    """
    Concrete Decorator that adds additional rich-text notes/comments to the task details.
    """
    def __init__(self, task: TaskComponent, notes: str):
        super().__init__(task)
        self.notes = notes

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["notes"] = self.notes
        return details

class AttachmentDecorator(TaskDecorator):
    """
    Concrete Decorator that adds attachments (file links, image paths) to the task details.
    """
    def __init__(self, task: TaskComponent, attachments: List[str]):
        super().__init__(task)
        self.attachments = attachments

    def get_details(self) -> Dict[str, Any]:
        details = super().get_details()
        details["attachments"] = self.attachments
        return details
