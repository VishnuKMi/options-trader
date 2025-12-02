import { getCurrentPrice } from '@/utils/pyth-price';

export async function GET() {
  const price = await getCurrentPrice();
  return new Response(JSON.stringify({ price }), { status: 200 });
}
