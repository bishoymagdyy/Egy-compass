const axios = require('axios');
const crypto = require('crypto');
const BasePaymentProvider = require('./base.provider');
const ApiError = require('../../../utils/ApiError');

class PaymobProvider extends BasePaymentProvider {
  constructor() {
    super();
    this.apiKey = process.env.PAYMOB_API_KEY;
    this.hmacSecret = process.env.PAYMOB_HMAC_SECRET;
    this.baseUrl = 'https://accept.paymob.com/api';
  }

  /**
   * Step 1: Authenticate with Paymob to get an Auth Token
   */
  async _authenticate() {
    try {
      const response = await axios.post(`${this.baseUrl}/auth/tokens`, {
        api_key: this.apiKey
      });
      return response.data.token;
    } catch (error) {
      console.error('Paymob Auth Error:', error.response?.data || error.message);
      throw new ApiError(500, 'Payment gateway authentication failed', 'ERR_PAYMENT_GATEWAY_AUTHENTICATION_FAILED');
    }
  }

  /**
   * Step 2: Register a new Order in Paymob
   */
  async _registerOrder(authToken, amount, currency, merchantOrderId) {
    try {
      const response = await axios.post(`${this.baseUrl}/ecommerce/orders`, {
        auth_token: authToken,
        delivery_needed: 'false',
        amount_cents: amount, // Paymob natively uses cents/piasters
        currency: currency,
        merchant_order_id: merchantOrderId, // Our unique reference mapping
      });
      return response.data; // contains id (Paymob Order ID)
    } catch (error) {
      console.error('Paymob Order Error:', error.response?.data || error.message);
      throw new ApiError(500, 'Failed to register order with payment gateway', 'ERR_FAILED_TO_REGISTER_ORDER_WITH_PAYMENT_GATEWAY');
    }
  }

  /**
   * Step 3: Get the Payment Key Token for the specific Integration
   */
  async _getPaymentKey(authToken, orderId, amount, currency, billingData, integrationId) {
    try {
      const response = await axios.post(`${this.baseUrl}/acceptance/payment_keys`, {
        auth_token: authToken,
        amount_cents: amount,
        expiration: 3600, // Token alive for 1 hour
        order_id: orderId,
        billing_data: billingData,
        currency: currency,
        integration_id: integrationId
      });
      return response.data.token;
    } catch (error) {
      console.error('Paymob Payment Key Error:', error.response?.data || error.message);
      throw new ApiError(500, 'Failed to generate payment key', 'ERR_FAILED_TO_GENERATE_PAYMENT_KEY');
    }
  }

  async createPaymentSession(data) {
    const { amount, currency = 'EGP', paymentMethod, billingData, bookingId } = data;

    // 1. Authenticate with Paymob
    const authToken = await this._authenticate();

    // 2. Register Order
    // Appending Date.now() prevents unique constraint errors in Paymob if we retry for same booking
    const merchantOrderId = `${bookingId}_${Date.now()}`;
    const orderData = await this._registerOrder(authToken, amount, currency, merchantOrderId);
    const paymobOrderId = orderData.id;

    // 3. Select Integration ID based on requested payment method
    let integrationId;
    let iframeUrl = '';
    let redirectUrl = '';

    if (paymentMethod === 'card') {
      integrationId = process.env.PAYMOB_CARD_INTEGRATION_ID;
      if (!integrationId) throw new ApiError(500, 'Card integration ID is not configured', 'ERR_CARD_INTEGRATION_ID_IS_NOT_CONFIGURED');
    } else if (paymentMethod === 'wallet') {
      integrationId = process.env.PAYMOB_WALLET_INTEGRATION_ID;
      if (!integrationId) throw new ApiError(500, 'Wallet integration ID is not configured', 'ERR_WALLET_INTEGRATION_ID_IS_NOT_CONFIGURED');
    } else {
      throw new ApiError(400, "Unsupported payment method. Must be 'card' or 'wallet'");
    }

    // 5. Construct mandatory billing_data object (Paymob requires all these fields)
    const safeBillingData = {
      first_name: billingData.first_name || "NA",
      last_name: billingData.last_name || "NA",
      email: billingData.email || "test@test.com",
      phone_number: billingData.phone_number || "01010101010",
      apartment: billingData.apartment || "NA",
      floor: billingData.floor || "NA",
      street: billingData.street || "NA",
      building: billingData.building || "NA",
      shipping_method: "NA",
      postal_code: billingData.postal_code || "NA",
      city: billingData.city || "NA",
      country: billingData.country || "NA",
      state: billingData.state || "NA",
    };

    // 6. Generate Payment Key Token
    const paymentKeyToken = await this._getPaymentKey(
      authToken,
      paymobOrderId,
      amount,
      currency,
      safeBillingData,
      integrationId
    );

    // 5. Construct User Response URL based on method
    if (paymentMethod === 'card') {
      const iframeId = process.env.PAYMOB_CARD_IFRAME_ID;
      if (!iframeId) throw new ApiError(500, 'Card iframe ID is not configured', 'ERR_CARD_IFRAME_ID_IS_NOT_CONFIGURED');
      
      iframeUrl = `https://accept.paymob.com/api/acceptance/iframes/${iframeId}?payment_token=${paymentKeyToken}`;
      
    } else if (paymentMethod === 'wallet') {
      // Wallet payments require us to trigger the 'pay' endpoint directly to get the redirect URL
      try {
        const payResponse = await axios.post(`${this.baseUrl}/acceptance/payments/pay`, {
          source: {
            identifier: safeBillingData.phone_number, 
            subtype: "WALLET"
          },
          payment_token: paymentKeyToken
        });
        
        redirectUrl = payResponse.data.redirect_url || payResponse.data.iframe_redirection_url || payResponse.data.data?.redirect_url || '';
        
        if (!redirectUrl) {
           console.error("Paymob Wallet response missing redirect_url. Full response:", JSON.stringify(payResponse.data));
           throw new ApiError(500, 'Payment gateway rejected the wallet transaction or did not return a valid payment link.', 'ERR_PAYMENT_GATEWAY_REJECTED_THE_WALLET_TRANSACTION_OR_DID_NOT_RETURN_A_VALID_PAYMENT_LINK');
        }

      } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error('Paymob Wallet Pay Error:', error.response?.data || error.message);
        throw new ApiError(500, 'Failed to initiate wallet payment', 'ERR_FAILED_TO_INITIATE_WALLET_PAYMENT');
      }
    }

    return {
      providerOrderId: paymobOrderId.toString(),
      paymentToken: paymentKeyToken,
      iframeUrl,
      redirectUrl
    };
  }

  verifyWebhook(payloadObj, receivedHmac) {
    if (!this.hmacSecret) {
      console.warn('PAYMOB_HMAC_SECRET not set. Webhook verification failing closed (UNSAFE if forced bypass).');
      // If you want to bypass in dev, change this to: return process.env.NODE_ENV !== 'production';
      return false; 
    }

    // Paymob requires concatenating exactly these 20 fields in lexicographical order
    const lexicalKeys = [
      'amount_cents', 'created_at', 'currency', 'error_occured',
      'has_parent_transaction', 'id', 'integration_id', 'is_3d_secure',
      'is_auth', 'is_capture', 'is_refunded', 'is_standalone_payment',
      'is_voided', 'order.id', 'owner', 'pending', 'source_data.pan',
      'source_data.sub_type', 'source_data.type', 'success'
    ];

    let concatenatedString = '';
    
    // Extract nested keys (e.g. 'order.id') safely
    for (const key of lexicalKeys) {
      const parts = key.split('.');
      let value = payloadObj;
      for (const part of parts) {
        value = value ? value[part] : '';
      }
      
      // Paymob expects booleans as strings "true" / "false" in the hash
      if (typeof value === 'boolean') {
          value = value ? 'true' : 'false';
      } else if (value === undefined || value === null) {
          value = ''; // Prevent appending the literal string "undefined"
      }
      concatenatedString += value;
    }

    const calculatedHmac = crypto
      .createHmac('sha512', this.hmacSecret)
      .update(concatenatedString)
      .digest('hex');

    return calculatedHmac === receivedHmac;
  }

  parseWebhookEvent(payload) {
    // Extract normalized status based on success/pending flags
    let status = 'Pending';
    if (payload.success === true) {
      status = 'Success';
    } else if (payload.success === false && payload.pending === false) {
      status = 'Failed';
    } else if (payload.is_refunded === true) {
      status = 'Refunded';
    }

    return {
      status,
      providerOrderId: payload.order?.id?.toString(),
      transactionId: payload.id?.toString(), // The actual payment txn id in Paymob
      amount: payload.amount_cents / 100, // Convert piasters back to EGP
      raw: payload
    };
  }
}

module.exports = PaymobProvider;
