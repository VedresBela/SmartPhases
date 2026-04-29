import React from 'react';
import { HistoryComponent } from './History';

export default function CalendarPage() {
  return (
    <div className="w-full">
      <HistoryComponent isCalendarPage={true} />
    </div>
  );
}
