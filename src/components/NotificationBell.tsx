import {useEffect, useState} from 'react';
import { View, Text, TouchableOpacity, TouchableWithoutFeedback, Modal, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';
import { colors } from '../styles/colors';
import { styles } from '../styles/notification-bell';
import { Notification } from '../constants/Notification';
import * as Notifications from 'expo-notifications';

export const NotificationBell = ({ token }: { token: string | null }) => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);

    const authHeader = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };

    const { data: notifications = [] } = useQuery<Notification[]>({
        queryKey: ['notifications'],
        enabled: !!token,
        queryFn: async () => {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/event/notification`, {
                method: 'GET',
                headers: authHeader
            });
            const data = await res.json();
            if (data.success) {
                return data.response as Notification[];
            }
            throw new Error(data.error);
        }
    });

    const markReadMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/event/notification/read`, {
                method: 'PUT',
                headers: authHeader
            });
            const data = await res.json();
            if (!data.success) {
                throw new Error(data.error);
            }
        },
        onMutate: async () => {
            await queryClient.cancelQueries({ queryKey: ['notifications'] });
            const previous = queryClient.getQueryData<Notification[]>(['notifications']);
            queryClient.setQueryData<Notification[]>(['notifications'], (old) =>
                old?.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() }))
            );
            return { previous };
        },
        onError: (_err, _vars, context) => {
            if (context?.previous) {
                queryClient.setQueryData(['notifications'], context.previous);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (notificationId: number) => {
            const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/event/notification?id=${notificationId}`, {
                method: 'DELETE',
                headers: authHeader
            });
            const data = await res.json();
            if (!data.success) {
                throw new Error(data.error);
            }
        },
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: ['notifications'] });
        }
    });

    const unreadCount = notifications.filter((n) => !n.readAt).length;

    const handleOpen = () => {
        setOpen(true);
        if (unreadCount > 0) {
            markReadMutation.mutate();
            void Notifications.setBadgeCountAsync(0);
        }
    }

    const handleSelect = (notification: Notification) => {
        setOpen(false);
        setTimeout(() => {
            router.push({
                pathname: '/event/[id]',
                params: { id: String(notification.eventId), groupId: String(notification.groupId) }
            });
        }, 100);
    }

    useEffect(() => {
        void Notifications.setBadgeCountAsync(unreadCount);
    }, [unreadCount]);

    const renderRightActions = (notificationId: number) => (
        <TouchableOpacity
            style={styles.deleteAction}
            onPress={() => deleteMutation.mutate(notificationId)}
        >
            <Ionicons name="trash-outline" size={20} color="#fff" />
        </TouchableOpacity>
    );

    return (
        <>
            <TouchableOpacity style={styles.iconButton} onPress={handleOpen}>
                <Ionicons name="notifications-outline" size={24} color={colors.terracotta.primary} />
                {unreadCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                    </View>
                )}
            </TouchableOpacity>
            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                <GestureHandlerRootView>
                    <TouchableWithoutFeedback onPress={() => setOpen(false)}>
                        <View style={styles.overlay}>
                            <TouchableWithoutFeedback>
                                <View style={styles.panel}>
                                    {notifications.length === 0 ? (
                                        <Text style={styles.emptyText}>No notifications</Text>
                                    ) : (
                                        <FlatList
                                            data={notifications}
                                            keyExtractor={(item) => String(item.id)}
                                            style={styles.list}
                                            renderItem={({ item, index }) => (
                                                <Swipeable
                                                    renderRightActions={() => renderRightActions(item.id)}
                                                    overshootRight={false}
                                                >
                                                    <TouchableOpacity
                                                        style={[
                                                            styles.item,
                                                            index < notifications.length - 1 && styles.itemBorder,
                                                            !item.readAt && styles.itemUnread
                                                        ]}
                                                        onPress={() => handleSelect(item)}
                                                    >
                                                        <View style={styles.itemHeaderRow}>
                                                            {!item.readAt && <View style={styles.unreadDot} />}
                                                            <Text style={[styles.itemTitle, !item.readAt && styles.itemTitleUnread]}>
                                                                {item.type === 'new_event' ? 'New event' : 'Reminder'}
                                                            </Text>
                                                        </View>
                                                        <Text style={[styles.itemText, !item.readAt && styles.itemTextUnread]}>
                                                            {item.type === 'new_event' && item.groupName
                                                                ? `${item.eventName} from ${item.groupName}`
                                                                : item.eventName}
                                                        </Text>
                                                    </TouchableOpacity>
                                                </Swipeable>
                                            )}
                                        />
                                    )}
                                </View>
                            </TouchableWithoutFeedback>
                        </View>
                    </TouchableWithoutFeedback>
                </GestureHandlerRootView>
            </Modal>
        </>
    );
}
