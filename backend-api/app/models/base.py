from abc import ABC, abstractmethod
from typing import Dict, Any

class TaskComponent(ABC):
    """
    The Base Component interface defines operations that can be altered by decorators.
    """
    id: int
    title: str
    description: str
    due_date: str
    priority: str
    assignee: str
    status: str
    task_type: str

    @abstractmethod
    def get_details(self) -> Dict[str, Any]:
        """
        Returns a dictionary representation of the task details.
        This will be decorated by concrete decorators.
        """
        pass
