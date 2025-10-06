import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import notificationsData from '@/data/notifications.json';

// ✅ Khai báo kiểu dữ liệu cho mỗi thông báo
type NotificationItem = {
  id: string;
  title: string;
  message: string;
  time: string;
};

export default function NotifyScreen() {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    // ✅ Giả lập fetch dữ liệu từ JSON
    setNotifications(notificationsData as NotificationItem[]);
  }, []);

  return (
    <LinearGradient
      colors={
        colors.background === '#1c1c1e'
          ? ['#1c1c1e', '#2c2c2e']
          : ['#e0f7fa', '#ffffff']
      }
      style={styles.wrapper}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.header, { color: colors.accent }]}>
          Thông báo bảo hành
        </Text>

        {notifications.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.card, { backgroundColor: colors.card }]}
            activeOpacity={0.8}
          >
            <View style={styles.cardContent}>
              <Text style={[styles.title, { color: colors.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.message, { color: colors.text }]}>
                {item.message}
              </Text>
            </View>
            <Text style={[styles.time, { color: '#999' }]}>{item.time}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 25,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  cardContent: {
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    textAlign: 'right',
  },
});