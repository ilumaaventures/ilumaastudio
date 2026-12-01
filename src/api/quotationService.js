import baseApi from "./baseApi";
import { submitRfq, fetchMyRfqs, fetchRfqById } from "./rfqService";

/**
 * Fetch public quotation details by quotationNumber or ID
 * @param {string} id - quotationNumber or RFQ ID
 */
export const fetchPublicQuotation = async (id) => {
  try {
    const response = await baseApi.get(`/quotations/public/${id}`);
    return response.data;
  } catch (error) {
    console.error("API error fetching public quotation:", error);
    throw error;
  }
};

/**
 * Customer response to quotation (accept or reject)
 * @param {string} id
 * @param {Object} data - { action: 'accept' | 'reject', reason?: string }
 */
export const respondPublicQuotation = async (id, data) => {
  try {
    const response = await baseApi.post(`/quotations/public/${id}/respond`, data);
    return response.data;
  } catch (error) {
    console.error("API error responding to quotation:", error);
    throw error;
  }
};

/**
 * Create Razorpay Order for quotation checkout
 * @param {string} id
 * @param {Object} data - { shippingAddress }
 */
export const createRazorpayOrderForQuotation = async (id, data = {}) => {
  try {
    const response = await baseApi.post(
      `/quotations/public/${id}/create-razorpay-order`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("API error creating Razorpay order for quotation:", error);
    throw error;
  }
};

/**
 * Verify Razorpay payment signature and create official Order
 * @param {string} id
 * @param {Object} verificationData
 */
export const verifyPaymentAndCreateOrder = async (id, verificationData) => {
  try {
    const response = await baseApi.post(
      `/quotations/public/${id}/verify-and-create-order`,
      verificationData
    );
    return response.data;
  } catch (error) {
    console.error("API error verifying payment and creating order:", error);
    throw error;
  }
};

/**
 * Accept quotation with Proforma Invoice (Offline / Bank Transfer)
 * @param {string} id
 * @param {Object} data - { shippingAddress, notes }
 */
export const acceptOfflineQuotation = async (id, data) => {
  try {
    const response = await baseApi.post(
      `/quotations/public/${id}/accept-offline`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("API error accepting offline quotation:", error);
    throw error;
  }
};

export { submitRfq, fetchMyRfqs, fetchRfqById };

export default {
  submitRfq,
  fetchMyRfqs,
  fetchRfqById,
  fetchPublicQuotation,
  respondPublicQuotation,
  createRazorpayOrderForQuotation,
  verifyPaymentAndCreateOrder,
  acceptOfflineQuotation,
};
