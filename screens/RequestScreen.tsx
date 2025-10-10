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
  warrantyDays: number;
};

type RequestItem = {
  orderId: string;
  productName: string;
  orderCode: string;
  issueDescription: string;
  status: string;
  createdAt: string;
  address: string; // thêm địa chỉ
};

// Hàm tính số ngày bảo hành còn lại
const getRemainingWarrantyDays = (product: Product) => {
  if (!product.warrantyDays) return null;

  const purchaseDate = new Date(product.serviceDate);
  const expiryDate = new Date(purchaseDate);
  expiryDate.setDate(expiryDate.getDate() + product.warrantyDays);

  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays > 0 ? diffDays : 0;
};

export default function RequestScreen() {
  const [selectedCode, setSelectedCode] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [address, setAddress] = useState(''); // state địa chỉ
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const { colors } = useTheme();

  useEffect(() => {
    setRequests(requestsData as RequestItem[]);
  }, []);

  useEffect(() => {
    const found = (userProducts as Product[]).find((p) => p.orderCode === selectedCode);
    setSelectedProduct(found || null);
  }, [selectedCode]);

  const sortedProducts = [...(userProducts as Product[])].sort(
    (a, b) => new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()
  );

  const handleSubmit = () => {
    if (!selectedProduct || !issueDescription || !address) {
      Alert.alert('Vui lòng chọn sản phẩm, nhập mô tả sự cố và địa chỉ');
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
      address,
    };

    setRequests([newRequest, ...requests]);
    setSelectedCode('');
    setIssueDescription('');
    setAddress('');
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
                  label={item.productName}
                  value={item.orderCode}
                />
              ))}
            </Picker>
          </View>

          {selectedProduct && (
            <View style={{ marginBottom: 12 }}>
              <Text style={[styles.label, { color: colors.text }]}>
                Ngày mua: {new Date(selectedProduct.serviceDate).toLocaleDateString()}
              </Text>
              <Text style={[styles.label, { color: colors.text }]}>
                Thời hạn bảo hành: {selectedProduct.warrantyDays} ngày
              </Text>
              <Text style={[styles.label, { color: colors.text }]}>
                Còn lại: {getRemainingWarrantyDays(selectedProduct)} ngày
              </Text>
              <Text style={[styles.label, { color: colors.text }]}>
                Trạng thái: {selectedProduct.warrantyStatus}
              </Text>
            </View>
          )}


          <Text style={[styles.label, { color: colors.text }]}>Địa chỉ</Text>
          <TextInput
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.background },
            ]}
            placeholder="Nhập địa chỉ của bạn"
            placeholderTextColor="#999"
            value={address}
            onChangeText={setAddress}
          />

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
            <Text style={[styles.requestDesc, { color: colors.text }]}>
              Địa chỉ: {item.address}
            </Text>
            <Text style={[styles.requestStatus]}>
              {item.status} • {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    gap: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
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
    borderRadius: 16,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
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
    overflow: 'hidden',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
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
    maxWidth: '100%',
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
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  requestDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  requestStatus: {
    fontSize: 12,
    textAlign: 'right',
    color: '#999',
  },
});