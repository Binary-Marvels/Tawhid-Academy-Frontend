export interface SlotDataInterface {
  slots: any[]; // Assuming Slot is the correct type for slots
  shiftTime: ShiftTime;
}

export interface ShiftTime {
  start: string;
  end: string;
  timezone: string;
}
