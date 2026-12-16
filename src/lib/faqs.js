// Questions shown on every product page and marked up as FAQPage.
// Written as direct, self-contained answers: this is the format answer
// engines (Google AI Overviews, ChatGPT, Perplexity) quote from.
import { SHIPPING } from '@/lib/site';

const cod = SHIPPING.codCities.join(' and ');
const [minDays, maxDays] = SHIPPING.otherCitiesDays;

export const PRODUCT_FAQS = [
  {
    q: 'Is Cash on Delivery (COD) available?',
    a: `Yes. Cash on Delivery is available in ${cod}, with a Rs. ${SHIPPING.cost} delivery charge paid in advance. For other cities in Pakistan, pay in advance by Easypaisa, JazzCash or bank transfer.`,
  },
  {
    q: 'How long does delivery take?',
    a: `Orders in ${SHIPPING.sameDayCities.join(' and ')} are usually delivered the same day. Orders to other cities in Pakistan usually arrive in ${minDays} to ${maxDays} working days.`,
  },
  {
    q: 'How much is delivery?',
    a: `Delivery is a flat Rs. ${SHIPPING.cost} anywhere in Pakistan.`,
  },
  {
    q: 'Is this product genuine?',
    a: "Yes. Furr & Feather's Hospital sells only genuine products sourced from authorized distributors.",
  },
  {
    q: 'How can I track my order?',
    a: 'Open the Track Order page and enter your Order ID and phone number, or only your phone number to see all of your orders.',
  },
];
