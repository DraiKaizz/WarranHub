import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import requestsData from '@/data/requests.json';
import userProducts from '@/data/warranty.json';

type Product = {
  orderCode: string;
  productName: string;
  serviceDate: string;
  warrantyStatus: string;
};

type RequestItem = {
  orderId: string;
  productName: string;
  orderCode: string;
  issueDescription: string;
  status: string;
  createdAt: string;
};

export default function RequestScreen() {
  const [selectedCode, setSelectedCode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const { colors } = useTheme();

  useEffect(() => {
    setRequests(requestsData as RequestItem[]);
  }, []);

  useEffect(() => {
    const found = userProducts.find((p) => p.orderCode === selectedCode);
    setSelectedProduct(found || null);
  }, [selectedCode]);

  const sortedProducts = [...userProducts].sort(
    (a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()
  );

  const handleSubmit = () => {
    if (!selectedProduct || !issueDescription) {
      Alert.alert('Vui lòng chọn sản phẩm và mô tả sự cố');
      return;
    }

    const isWarranty = selectedProduct.warrantyStatus === 'Còn hiệu lực';
    const requestType = isWarranty ? 'bảo hành' : 'sửa chữa';

    Alert.alert(`✅ Yêu cầu ${requestType} đã được gửi thành công!`);

    const newRequest: RequestItem = {
      orderId: `DH${requests.length + 1}`.padStart(5, '0'),
      productName: selectedProduct.productName,
      orderCode: selectedProduct.orderCode,
      issueDescription,
      status: 'Đang xử lý',
      createdAt: new Date().toISOString(),
    };

    setRequests([newRequest, ...requests]);
    setSelectedCode('');
    setIssueDescription('');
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
        <Text style={[styles.title, { color: colors.accent }]}>
          Gửi yêu cầu bảo hành / sửa chữa
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.text }]}>Chọn sản phẩm</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedCode}
              onValueChange={(code) => setSelectedCode(code)}
              style={{ color: colors.text }}
            >
              <Picker.Item label="-- Chọn sản phẩm --" value="" />
              {sortedProducts.map((item) => (
                <Picker.Item
                  key={item.orderCode}
                  label={`${item.productName} (${item.orderCode}) • Ngày mua: ${new Date(item.serviceDate).toLocaleDateString()}`}
                  value={item.orderCode}
                />
              ))}
            </Picker>
          </View>

          <Text style={[styles.label, { color: colors.text }]}>Mô tả sự cố</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { color: colors.text, backgroundColor: colors.background },
            ]}
            placeholder="Mô tả chi tiết vấn đề bạn gặp phải"
            placeholderTextColor="#999"
            value={issueDescription}
            onChangeText={setIssueDescription}
            multiline
            numberOfLines={4}
          />

          {selectedProduct && (
            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor:
                    selectedProduct.warrantyStatus === 'Còn hiệu lực'
                      ? '#4caf50'
                      : '#2196f3',
                },
              ]}
              onPress={handleSubmit}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>
                {selectedProduct.warrantyStatus === 'Còn hiệu lực'
                  ? 'Gửi yêu cầu bảo hành'
                  : 'Yêu cầu sửa chữa'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.subHeader, { color: colors.accent }]}>
          Yêu cầu đã gửi
        </Text>

        {requests.map((item) => (
          <View
            key={item.orderId}
            style={[styles.requestCard, { backgroundColor: colors.card }]}
          >
            <Text style={[styles.requestTitle, { color: colors.text }]}>
              Đơn hàng {item.orderId}: {item.productName} ({item.orderCode})
            </Text>
            <Text style={[styles.requestDesc, { color: colors.text }]}>
              {item.issueDescription}
            </Text>
            <Text style={[styles.requestStatus, { color: '#999' }]}>
              {item.status} • {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  subHeader: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 30,
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginBottom: 16,
    overflow: 'hidden',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  requestCard: {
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
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  requestDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  requestStatus: {
    fontSize: 12,
    textAlign: 'right',
  },
});