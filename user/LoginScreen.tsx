import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = {
  setIsLoggedIn: (value: boolean) => void;
};

const LoginScreen: React.FC<Props> = ({ setIsLoggedIn }) => {
  const { colors } = useTheme();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const inputsRef = useRef<Array<TextInput | null>>([]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    let interval: number;
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSendOtp = () => {
    const isValid = /^0\d{9}$/.test(phone.trim());
    if (!isValid) {
      Alert.alert('Số điện thoại không hợp lệ.');
      return;
    }

    setStep('otp');
    setTimer(60);
    setCanResend(false);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError('');

    inputsRef.current[0]?.focus();
  };

  const handleDigitChange = (value: string, index: number) => {
    if (/^\d?$/.test(value)) {
      const updated = [...otpDigits];
      updated[index] = value;
      setOtpDigits(updated);
      setOtpError('');


      if (value && index < 5) {
        inputsRef.current[index + 1]?.focus();
      }

      if (updated.every((digit) => digit !== '')) {
        const code = updated.join('');
        verifyOtp(code);
      }
    }
  };

  const verifyOtp = async (code: string) => {
    if (code === '123456') {
      await AsyncStorage.setItem('isLoggedIn', 'true');
      setIsLoggedIn(true);
    } else {
      Alert.alert('Mã xác thực không đúng.');
      setOtpError('Mã xác thực không đúng.');
      setOtpDigits(['', '', '', '', '', '']);
      inputsRef.current[0]?.focus();
    }
  };

  const handleResendOtp = () => {
    setTimer(60);
    setCanResend(false);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError('');
    inputsRef.current[0]?.focus();
    Alert.alert('Mã xác thực mới đã được gửi.');
  };

  const handleBackToPhone = () => {
    setStep('phone');
    setPhone('');
    setOtpDigits(['', '', '', '', '', '']);
    setTimer(60);
    setCanResend(false);
    setOtpError('');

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
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {step === 'phone' ? (
            <>
              <Text style={[styles.title, { color: colors.accent }]}>
                Đăng nhập bảo hành
              </Text>
              <Text style={[styles.subtitle, { color: colors.text }]}>
                Nhập số điện thoại để nhận mã xác thực
              </Text>
              <TextInput
                style={[
                  styles.input,
                  { color: colors.text, backgroundColor: colors.background },
                ]}
                placeholder="VD: 0901234567"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.accent }]}
                onPress={handleSendOtp}
              >
                <Text style={styles.buttonText}>Gửi mã xác thực</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={[styles.title, { color: colors.accent }]}>
                Nhập mã xác thực
              </Text>
              <Text style={[styles.subtitle, { color: colors.text }]}>
                Đã gửi mã đến số {phone}
              </Text>
              <View style={styles.otpRow}>
                {otpDigits.map((digit, index) => (
                    <TextInput
                    key={index}
                    ref={(ref) => {
                        inputsRef.current[index] = ref;
                    }}
                    style={[
                        styles.otpInput,
                        { color: colors.text, backgroundColor: colors.card },
                    ]}
                    keyboardType="number-pad"
                    maxLength={1}
                    value={digit}
                    onChangeText={(value) => handleDigitChange(value, index)}
                    textAlign="center"
                    />

                ))}
              </View>

              {otpError !== '' && (
                <Text style={[styles.errorText, { color: 'red' }]}>
                    {otpError}
                </Text>
                )}


              <Text style={{ color: colors.text, marginBottom: 10 }}>
                {canResend
                  ? 'Bạn có thể gửi lại mã.'
                  : `Gửi lại mã sau ${timer}s`}
              </Text>

              {canResend && (
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={handleResendOtp}
                >
                  <Text style={[styles.linkText, { color: colors.accent }]}>
                    Gửi lại mã
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.linkButton}
                onPress={handleBackToPhone}
              >
                <Text style={[styles.linkText, { color: colors.accent }]}>
                  Nhập số khác
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 24,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
    otpInput: {
    width: 48,
    height: 56,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    fontSize: 24,
    textAlign: 'center',
    textAlignVertical: 'center', 
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    },

  linkButton: {
    marginTop: 10,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
  fontSize: 14,
  fontWeight: '500',
  textAlign: 'center',
  marginBottom: 10,
},
});

export default LoginScreen;