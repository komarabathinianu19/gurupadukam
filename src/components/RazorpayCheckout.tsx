import { useMemo } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { colors, spacing } from '@/theme';
import type { CheckoutResult, RegistrationOrder } from '@/services/payments';

type Msg =
  | ({ type: 'success' } & CheckoutResult)
  | { type: 'failed'; reason: string }
  | { type: 'dismiss' };

type Props = {
  visible: boolean;
  order: RegistrationOrder | null;
  prefill: { name: string; email: string; contact: string };
  onSuccess: (r: CheckoutResult) => void;
  onFailure: (reason: string) => void;
  onClose: () => void;
};

const safe = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

function buildHtml(order: RegistrationOrder, prefill: Props['prefill']) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#FFF9F0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;color:#786D64}</style>
<script src="https://checkout.razorpay.com/v1/checkout.js"></script></head><body><p>Opening secure checkout…</p><script>
function post(m){window.ReactNativeWebView.postMessage(JSON.stringify(m));}
try{
var rzp=new Razorpay({key:${safe(order.keyId)},amount:${safe(order.amount)},currency:${safe(order.currency)},order_id:${safe(order.orderId)},
name:'Gurupadukam',description:'Purohit registration fee',prefill:${safe(prefill)},theme:{color:'#E87920'},
handler:function(r){post({type:'success',razorpay_order_id:r.razorpay_order_id,razorpay_payment_id:r.razorpay_payment_id,razorpay_signature:r.razorpay_signature});},
modal:{ondismiss:function(){post({type:'dismiss'});}}});
rzp.on('payment.failed',function(r){post({type:'failed',reason:(r&&r.error&&r.error.description)||'Payment failed'});});
rzp.open();
}catch(e){post({type:'failed',reason:'Could not load checkout. Check your internet connection.'});}
</script></body></html>`;
}

/** Razorpay Standard Checkout inside a WebView. The result is only a CLAIM; the backend verifies it. */
export function RazorpayCheckout({ visible, order, prefill, onSuccess, onFailure, onClose }: Props) {
  const html = useMemo(() => (order ? buildHtml(order, prefill) : ''), [order, prefill]);
  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data) as Msg;
      if (m.type === 'success') onSuccess(m);
      else if (m.type === 'failed') onFailure(m.reason);
      else onClose();
    } catch {
      onFailure('Unexpected response from checkout.');
    }
  };
  return (
    <Modal visible={visible && !!order} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.bar}>
          <Text style={styles.title}>Secure payment</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close payment" hitSlop={12}>
            <Text style={styles.close}>Close</Text>
          </Pressable>
        </View>
        {order ? (
          <WebView
            originWhitelist={['*']}
            source={{ html, baseUrl: 'https://checkout.razorpay.com' }}
            onMessage={onMessage}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            renderLoading={() => <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.saffron} />}
            setSupportMultipleWindows={false}
            onShouldStartLoadWithRequest={(req) => {
              // Hand UPI / app deep links to the OS instead of loading them in the WebView.
              if (/^(https?|about|data|blob):/i.test(req.url)) return true;
              Linking.openURL(req.url).catch(() => undefined);
              return false;
            }}
          />
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ivory },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  close: { color: colors.deepSaffron, fontWeight: '700', fontSize: 15 },
});
