from apscheduler.schedulers.background import BackgroundScheduler

from app.database.database import SessionLocal
from app.services.evaluation_analytics_flush_service import (
    EvaluationAnalyticsFlushService,
)
from app.services.cleanup_service import CleanupService

scheduler = BackgroundScheduler()


def flush_job():
    db = SessionLocal()

    try:
        result = EvaluationAnalyticsFlushService.flush(db)

        print(
            f"✅ Daily Analytics Flush Completed "
            f"({result['records_flushed']} records)"
        )
    finally:
        db.close()

def cleanup_scan_job():
    db = SessionLocal()

    try:
        CleanupService.scan_flags(db)

        print(
            "✅ Cleanup Scan Completed Successfully"
        )

    finally:
        db.close()

def start_scheduler():

    if scheduler.running:
        return

    # scheduler.add_job(
    #     flush_job,
    #     trigger="cron",
    #     hour=0,
    #     minute=0,
    #     id="daily_flush",
    #     replace_existing=True,
    # )
    scheduler.add_job(
    flush_job,
    trigger="interval",
    seconds=30,
    id="daily_flush",
    replace_existing=True,
)
    scheduler.add_job(
    cleanup_scan_job,
    trigger="interval",
    seconds=60,
    id="cleanup_scan",
    replace_existing=True,
)

    scheduler.start()

    print("✅ Scheduler Started")