const PaymobProvider = require('./providers/paymob.provider');
const ApiError = require('../../utils/ApiError');

class PaymentFactory {
  /**
   * Returns an instance of the requested payment provider
   * @param {string} providerName - 'Paymob' is the default
   * @returns {import('./providers/base.provider')}
   */
  static getProvider(providerName = 'Paymob') {
    switch (providerName) {
      case 'Paymob':
        return new PaymobProvider();
      default:
        throw new ApiError(500, `Payment Provider ${providerName} is not implemented`, 'ERR_PAYMENT_PROVIDER_PROVIDERNAME_IS_NOT_IMPLEMENTED');
    }
  }
}

module.exports = PaymentFactory;
