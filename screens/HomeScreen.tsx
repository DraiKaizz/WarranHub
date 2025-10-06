import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import warranty from '../data/warranty.json';

interface Product {
  orderCode: string;
  productName: string;
  serviceDate: string;
  warrantyStatus: string;
}

const HomeScreen: React.FC = () => {
  const [orderCode, setOrderCode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { colors } = useTheme();

  const handleLookup = () => {
    const found = warranty.find(
      (item: Product) =>
        item.orderCode.trim().toUpperCase() === orderCode.trim().toUpperCase()
    );
    if (found) {
      setSelectedProduct(found);
    } else {
      setSelectedProduct(null);
      Alert.alert('❌ Mã đơn hàng không tồn tại!');
    }
  };

  const handleWarrantyRequest = () => {
    if (!selectedProduct) return;

    if (selectedProduct.warrantyStatus === 'Hết hạn') {
      Alert.alert(
        '⛔ Bảo hành đã hết hạn',
        'Vui lòng sử dụng chức năng sửa chữa để được hỗ trợ.'
      );
      return;
    }

    if (selectedProduct.warrantyStatus === 'Đã gửi yêu cầu') {
      Alert.alert('⚠️ Bạn đã gửi yêu cầu bảo hành rồi.');
      return;
    }

    setSelectedProduct({
      ...selectedProduct,
      warrantyStatus: 'Đã gửi yêu cầu',
    });
    Alert.alert('✅ Yêu cầu bảo hành đã được gửi!');
  };

  const handleRepairRequest = () => {
    Alert.alert(
      '🔧 Yêu cầu sửa chữa',
      'Thông tin đã được ghi nhận. Trung tâm kỹ thuật sẽ liên hệ với bạn trong thời gian sớm nhất.'
    );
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
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.title, { color: colors.accent }]}>
            🔍 Tra cứu bảo hành dễ dàng
          </Text>
          <Text style={[styles.subtitle, { color: colors.text }]}>
            Mọi lúc mọi nơi
          </Text>

          <View style={styles.inputGroup}>
            <TextInput
              placeholder="Nhập mã đơn hàng hoặc số serial"
              placeholderTextColor="#999"
              value={orderCode}
              onChangeText={(text) => {
                setOrderCode(text);
                setSelectedProduct(null);
              }}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: '#ccc',
                },
              ]}
            />
            <TouchableOpacity
              onPress={handleLookup}
              style={[styles.lookupBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={styles.lookupText}>Tra cứu</Text>
            </TouchableOpacity>
          </View>

          {selectedProduct && (
            <View style={[styles.resultBox, { backgroundColor: '#f1f8e9' }]}>
              <Text style={[styles.resultTitle, { color: colors.text }]}>
                📦 {selectedProduct.productName}
              </Text>
              <Text style={{ color: colors.text }}>
                🛒 Ngày mua: {selectedProduct.serviceDate}
              </Text>
              <Text
                style={{
                  color:
                    selectedProduct.warrantyStatus === 'Còn hiệu lực'
                      ? '#4caf50'
                      : selectedProduct.warrantyStatus === 'Đã gửi yêu cầu'
                      ? '#ff9800'
                      : '#f44336',
                }}
              >
                📋 Trạng thái: {selectedProduct.warrantyStatus}
              </Text>

              {selectedProduct.warrantyStatus === 'Còn hiệu lực' && (
                <TouchableOpacity
                  onPress={handleWarrantyRequest}
                  style={styles.warrantyBtn}
                >
                  <Text style={{ color: '#fff' }}>Gửi yêu cầu bảo hành</Text>
                </TouchableOpacity>
              )}

              {selectedProduct.warrantyStatus === 'Hết hạn' && (
                <TouchableOpacity
                  onPress={handleRepairRequest}
                  style={styles.repairBtn}
                >
                  <Text style={{ color: '#fff' }}>Yêu cầu sửa chữa</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 420,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  inputGroup: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  lookupBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
  },
  lookupText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  resultBox: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#c5e1a5',
    marginTop: 10,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  warrantyBtn: {
    marginTop: 12,
    backgroundColor: '#4caf50',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  repairBtn: {
    marginTop: 12,
    backgroundColor: '#2196f3',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
});

export default HomeScreen;