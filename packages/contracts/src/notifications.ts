export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  /** Путь внутри сайта или null. */
  link: string | null;
  createdAt: string;
  readAt: string | null;
}
