import slotsFormation from '../../utils/summary.worker.utils';

/* eslint-disable no-restricted-globals */
self.onmessage = (e: any) => {
  const { data } = e;
  const {
    parentSlots,
    teachers,
    students,
    selectedTimezone,
    startDate,
    endDate,
    slotTypes,
    statuses,
    responseTeachers,
    stats,
    filterTotalStats,
    mtrToServer,
  } = data;

  // Perform heavy computation with the data

  const { combinedSlots: slotsFormatted, statsResult } = slotsFormation({
    parentSlots,
    startDate,
    endDate,
    slotTypes,
    statuses,
    ...(teachers ? { teachers } : { teachers: responseTeachers }),
    stats,
    // setStats,
    // setFilterTotalStats,
    filterTotalStats,
    multipleTimeRows: mtrToServer,
    selectedTimezone,
    students,
  });

  // Post the result back to the main thread
  self.postMessage({ slotsFormatted, statsResult });
};
