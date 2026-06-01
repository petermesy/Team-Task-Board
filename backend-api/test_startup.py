import sys
import traceback

try:
    print("Attempting to import app.main...")
    import app.main
    print("Import successful! Checking seeding...")
    # Clear database and try to seed to check for runtime exceptions
    app.main.db.tasks.clear()
    app.main.seed_tasks()
    print("Seeding successful! Startup check passed.")
except Exception as e:
    print("CRASH DETECTED:")
    traceback.print_exc()
    with open("crash_log.txt", "w") as f:
        traceback.print_exc(file=f)
    sys.exit(1)
