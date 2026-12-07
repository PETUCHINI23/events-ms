export const EventCategoryList = [
  'CONCIERTO',
  'TEATRO',
  'DEPORTES',
  'CONFERENCIA',
  'FESTIVAL',
  'OTRO',
] as const;

export type EventCategory = (typeof EventCategoryList)[number];
