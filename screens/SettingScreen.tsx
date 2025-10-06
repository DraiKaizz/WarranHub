import React, { FC } from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import settingsData from '@/data/settings.json';
import user from '@/data/user.json';

type Props = {
  setIsLoggedIn: (value: boolean) => void;
};

interface SettingItem {
  id: string;
  icon: string;
  label: string;
  action: string;
}

const SettingsScreen: FC<Props> = ({ setIsLoggedIn }) => {
  const { colors, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await AsyncStorage.removeItem('isLoggedIn');
    setIsLoggedIn(false);
  };

  const handleAction = (action: string) => {
    switch (action) {
      case 'toggleTheme':
        toggleTheme();
        break;
      case 'feedback':
        Linking.openURL(
          'mailto:support@yourapp.com?subject=Phản hồi&body=Viết ý kiến tại đây'
        );
        break;
      case 'callCenter':
        Linking.openURL('tel:18001234');
        break;
      case 'policy':
        Alert.alert('Chính sách sử dụng', 'Nội dung đang cập nhật...');
        break;
      case 'logout':
        handleLogout();
        break;
      default:
        Alert.alert('⚠️ Tính năng chưa được hỗ trợ');
    }
  };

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
        {/* Header + icon chuyển chế độ */}
        <View style={styles.headerRow}>
          <Text style={[styles.header, { color: colors.accent }]}>Cài đặt</Text>
          <TouchableOpacity onPress={() => handleAction('toggleTheme')}>
            <Ionicons
              name={colors.background === '#1c1c1e' ? 'moon' : 'sunny'}
              size={24}
              color={colors.accent}
            />
          </TouchableOpacity>
        </View>

        {/* Thẻ hồ sơ người dùng */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <Ionicons name="person-circle-outline" size={64} color={colors.accent} />
          <Text style={[styles.profileName, { color: colors.text }]}>{user.name}</Text>
          <Text style={[styles.profileInfo, { color: colors.text }]}>{user.phone}</Text>
        </View>

        {/* Danh sách tùy chọn */}
        {settingsData
          .filter((item) => item.action !== 'toggleTheme') // loại bỏ nút trùng
          .map((item: SettingItem) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.option, { backgroundColor: colors.card }]}
              onPress={() => handleAction(item.action)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={colors.accent}
                style={styles.icon}
              />
              <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    marginBottom: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: '700',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 30,
    width: '100%',
    maxWidth: 420,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
  },
  profileInfo: {
    fontSize: 14,
    marginBottom: 2,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  icon: {
    marginRight: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
});

export default SettingsScreen;