from abc import ABC, abstractmethod
from typing import List, Any

class SortingStrategy(ABC):
    """
    The Strategy interface declares operations common to all supported versions
    of some algorithm.
    """
    @abstractmethod
    def sort(self, tasks: List[Any]) -> List[Any]:
        pass

class SortByDueDate(SortingStrategy):
    """
    Concrete Strategy that sorts tasks by their due date.
    Tasks without due dates are pushed to the end.
    """
    def sort(self, tasks: List[Any]) -> List[Any]:
        # Helper to sort due dates. Since due_date is ISO date string (YYYY-MM-DD),
        # we can sort alphabetically. We treat empty due_date as very far in the future.
        return sorted(tasks, key=lambda t: t.get_details().get("due_date") or "9999-12-31")

class SortByUrgency(SortingStrategy):
    """
    Concrete Strategy that sorts tasks by priority weight: High -> Medium -> Low,
    sub-sorted by due date.
    """
    def sort(self, tasks: List[Any]) -> List[Any]:
        priority_weights = {"High": 1, "Medium": 2, "Low": 3}
        
        def sort_key(task):
            details = task.get_details()
            weight = priority_weights.get(details.get("priority", "Medium"), 2)
            due = details.get("due_date") or "9999-12-31"
            return (weight, due)

        return sorted(tasks, key=sort_key)

class SortByAssignee(SortingStrategy):
    """
    Concrete Strategy that sorts tasks alphabetically by assignee name.
    """
    def sort(self, tasks: List[Any]) -> List[Any]:
        return sorted(tasks, key=lambda t: (t.get_details().get("assignee") or "Unassigned").lower())

class SortingContext:
    """
    The Context defines the interface of interest to clients.
    """
    def __init__(self, strategy: SortingStrategy = None):
        self._strategy = strategy

    @property
    def strategy(self) -> SortingStrategy:
        return self._strategy

    @strategy.setter
    def strategy(self, strategy: SortingStrategy):
        self._strategy = strategy

    def execute_sorting(self, tasks: List[Any]) -> List[Any]:
        if not self._strategy:
            # Default sorting: return unchanged
            return tasks
        return self._strategy.sort(tasks)
