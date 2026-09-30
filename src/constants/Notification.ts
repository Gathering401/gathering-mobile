export interface Notification {
    id: number;
    userId: number;
    type: string;
    eventId: number;
    eventName: string;
    groupId: number | null;
    groupName: string | null;
    readAt: string | null;
    createdAt: string;
}
