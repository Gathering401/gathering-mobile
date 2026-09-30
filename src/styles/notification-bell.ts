import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const styles = StyleSheet.create({
    iconButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
    badge: {
        position: 'absolute',
        top: 2,
        right: 2,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: colors.terracotta.primary,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    badgeText: { fontSize: 10, color: '#fff', fontWeight: '600' },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.15)', alignItems: 'flex-end' },
    panel: {
        marginTop: 100,
        marginRight: 12,
        backgroundColor: '#fff',
        borderRadius: 10,
        width: 280,
        maxHeight: 400,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
        overflow: 'hidden',
    },
    list: { flexGrow: 0 },
    item: { paddingVertical: 12, paddingHorizontal: 16 },
    itemBorder: { borderBottomWidth: 1, borderBottomColor: '#eee' },
    itemTitle: { fontSize: 13, fontWeight: '600', color: colors.terracotta.text, marginBottom: 2 },
    itemText: { fontSize: 15, color: colors.terracotta.text },
    emptyText: { fontSize: 15, color: colors.terracotta.text, paddingVertical: 20, paddingHorizontal: 16, textAlign: 'center' },
    deleteAction: {
        backgroundColor: '#d97a7a',
        justifyContent: 'center',
        alignItems: 'center',
        width: 64,
    },
    itemUnread: {
        backgroundColor: colors.terracotta.lightFill,
    },
    itemHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    unreadDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.terracotta.primary,
    },
    itemTitleUnread: {
        fontWeight: '700',
    },
    itemTextUnread: {
        color: colors.terracotta.text,
    },
});
