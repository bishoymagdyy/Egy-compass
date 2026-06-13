class BasePaymentProvider {
  /**
   * Initializes a payment session with the provider.
   * @param {Object} data - Standardized payment data
   * @param {string} data.bookingId - Our system's booking ID
   * @param {number} data.amount - Amount in smallest currency unit (e.g., cents/piasters)
   * @param {string} data.currency - e.g., 'EGP'
   * @param {string} data.paymentMethod - 'card' or 'wallet'
   * @param {Object} data.billingData - Customer billing details (firstName, email, phone, etc.)
   * @returns {Promise<{paymentUrl: string, providerOrderId: string, redirectUrl: string}>}
   */
  async createPaymentSession(data) {
    throw new Error('createPaymentSession() must be implemented by the provider');
  }

  /**
   * Validates the authenticity of the webhook payload.
   * @param {Object} payload - The raw or parsed payload from the provider
   * @param {string} hmac - The HMAC hash sent in the headers or query params
   * @returns {boolean} - True if valid, false otherwise
   */
  verifyWebhook(payload, hmac) {
    throw new Error('verifyWebhook() must be implemented by the provider');
  }

  /**
   * Processes the parsed webhook payload to extract standardized status.
   * @param {Object} payload - The provider payload
   * @returns {{ status: 'Success'|'Failed'|'Pending', providerOrderId: string, amount: number, raw: Object }}
   */
  parseWebhookEvent(payload) {
    throw new Error('parseWebhookEvent() must be implemented by the provider');
  }
}

module.exports = BasePaymentProvider;
