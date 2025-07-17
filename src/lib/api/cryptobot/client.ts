/* eslint-disable */
import axios from 'axios';

import { CreateInvoiceOptions, GetInvoicesOptions, Invoice } from './types';
import { prepareCreateInvoiceOptions, prepareGetInvoicesOptions, toInvoice } from './utils';

export type NetworkEndpoint = 'mainnet' | 'testnet';

const endpoints: Record<NetworkEndpoint, string> = {
  mainnet: 'https://pay.crypt.bot/api',
  testnet: 'https://testnet-pay.crypt.bot/api',
};

export default class CryptoBotClient {
  private readonly _apiKey: string;
  private readonly _baseUrl: string;

  constructor(apiKey: string, endpoint: NetworkEndpoint) {
    this._apiKey = apiKey;
    this._baseUrl = endpoints[endpoint];
  }

  async createInvoice(options: CreateInvoiceOptions): Promise<Invoice> {
    const preparedOptions = prepareCreateInvoiceOptions(options);
    const qs = this.prepareParams(preparedOptions);

    const response = await axios.get(
      `${this._baseUrl}/createInvoice${qs.size ? `?${qs.toString()}` : ''}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Crypto-Pay-API-Token': this._apiKey,
        },
      },
    );

    return toInvoice(response.data.result);
  }

  async getInvoices(options: GetInvoicesOptions): Promise<Invoice[]> {
    const preparedOptions = prepareGetInvoicesOptions(options);
    const qs = this.prepareParams(preparedOptions);

    const response = await axios.get(
      `${this._baseUrl}/getInvoices${qs.size ? `?${qs.toString()}` : ''}`,
      {
        headers: {
          'Content-Type': 'application/json',
          'Crypto-Pay-API-Token': this._apiKey,
        },
      },
    );

    return response.data.result.items.map(toInvoice);
  }

  private prepareParams(options: Record<string, any>) {
    const params = new URLSearchParams();

    if (options) {
      Object.entries(options).forEach(([name, value]) => {
        if (value === null || value === undefined) return;

        if (Array.isArray(value)) {
          params.set(name, value.join(','));
        } else if (typeof value === 'object') {
          params.set(name, JSON.stringify(value));
        } else {
          params.set(name, String(value));
        }
      });
    }

    return params;
  }
}
