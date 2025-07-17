import axios from 'axios';

import { Invoice } from './types';

const apiHost = 'https://prod-api.lzt.market';

export default class LolzClient {
  private readonly _apiKey: string;
  private readonly _merchantId: number;

  constructor(apiKey: string, merchantId: number) {
    this._apiKey = apiKey;
    this._merchantId = merchantId;
  }

  async createInvoice(amount: number, paymentId: number, comment: string, urlSuccess: string) {
    const params = new URLSearchParams({
      currency: 'rub',
      amount: amount,
      payment_id: paymentId,
      comment: comment,
      url_success: urlSuccess,
      merchant_id: this._merchantId,
    } as Record<string, any>);

    const response = await axios.post<{ invoice: Invoice }>(
      `${apiHost}/invoice${params.size ? `?${params.toString()}` : ''}`,
      null,
      {
        headers: {
          authorization: `Bearer ${this._apiKey}`,
          Accept: 'application/json',
        },
      },
    );

    return response.data.invoice;
  }

  async getInvoice(invoiceId: string, paymentId: number) {
    const params = new URLSearchParams({
      invoice_id: invoiceId,
      payment_id: paymentId,
    } as Record<string, any>);

    const response = await axios.get<{ data: Invoice }>(
      `${apiHost}/invoice${params.size ? `?${params.toString()}` : ''}`,
      {
        headers: {
          authorization: `Bearer ${this._apiKey}`,
          Accept: 'application/json',
        },
      },
    );

    return response.data.data;
  }
}
