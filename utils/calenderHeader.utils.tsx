/* eslint-disable no-restricted-globals */

import { MutableRefObject } from 'react';

export const todayHandle = ({
  calendarRef,
  setFetchSlots,
  fetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.today();
  setFetchSlots(!fetchSlots);
};

export const nextHandle = ({
  calendarRef,
  fetchSlots,
  setFetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.next();
  setFetchSlots(!fetchSlots);
};

export const prevHandle = ({
  calendarRef,
  fetchSlots,
  setFetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.prev();
  setFetchSlots(!fetchSlots);
};

export const dayHandle = ({
  calendarRef,
  fetchSlots,
  setFetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.changeView(
    'timeGridDay',
  );
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set('currentView', 'timeGridDay');
  const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
  history.pushState({}, '', newUrl);
  setFetchSlots(!fetchSlots);
};

export const weekHandle = ({
  calendarRef,
  fetchSlots,
  setFetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.changeView(
    'timeGridWeek',
  );
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set('currentView', 'timeGridWeek');
  const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
  history.pushState({}, '', newUrl);
  setFetchSlots(!fetchSlots);
};

export const monthHandle = ({
  calendarRef,
  fetchSlots,
  setFetchSlots,
}: {
  calendarRef: MutableRefObject<any>;
  fetchSlots: boolean;
  setFetchSlots: (value: boolean) => void;
}) => {
  calendarRef.current.calendar.currentData.calendarApi.changeView(
    'dayGridMonth',
  );
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.set('currentView', 'dayGridMonth');
  const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
  history.pushState({}, '', newUrl);
  setFetchSlots(!fetchSlots);
};
